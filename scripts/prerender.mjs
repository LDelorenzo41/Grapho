// Seconde étape de `npm run build`, après `vite build`. Complète dist/ avec :
//
//   index.html, tarifs.html…  le HTML complet de chaque page publique (liste : src/lib/seo.ts)
//   app.html                  la coquille neutre des routes privées et de connexion
//   404.html                  la page servie par Netlify, avec un code 404, aux URL inconnues
//
// Les fichiers sont « à plat » (tarifs.html et non tarifs/index.html) pour que Netlify
// réponde directement sur /tarifs, sans redirection vers /tarifs/.
//
// Toute anomalie arrête le build : Netlify garde alors la version déjà en ligne.

import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const EMPTY_ROOT = '<div id="root"></div>';

function fail(message) {
  throw new Error(`Prérendu : ${message}`);
}

const count = (text, pattern) => (text.match(pattern) ?? []).length;

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Remplace une balise qui doit être présente une seule fois dans index.html. */
function replaceTag(html, pattern, tag) {
  const found = count(html, new RegExp(pattern, 'g'));
  if (found !== 1) fail(`${pattern} trouvé ${found} fois dans index.html, au lieu d'une.`);
  return html.replace(pattern, () => tag);
}

const setTitle = (html, title) =>
  replaceTag(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);

const setMeta = (html, attribute, name, content) =>
  replaceTag(
    html,
    new RegExp(`<meta ${attribute}="${name}" content="[^"]*" */?>`),
    `<meta ${attribute}="${name}" content="${escapeHtml(content)}" />`,
  );

const setCanonical = (html, url) =>
  replaceTag(html, /<link rel="canonical" href="[^"]*" *\/?>/, `<link rel="canonical" href="${url}" />`);

/** Charge le rendu React compilé pour Node, sans aucun accès à Supabase. */
async function loadRenderer() {
  await build({
    root,
    logLevel: 'warn',
    // Seule variable transmise : le mode (Supabase ou démo), pour obtenir le même rendu que le
    // navigateur. Ni l'URL ni la clé Supabase n'existent donc ici.
    envPrefix: 'VITE_USE_SUPABASE',
    build: { ssr: 'src/entry-server.tsx', outDir: ssrDir, emptyOutDir: true, copyPublicDir: false },
  });

  // MockAdapter lit localStorage dès son import, même hors mode démo.
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => null, setItem() {}, removeItem() {} },
  });
  globalThis.fetch = () => fail('appel réseau interdit pendant le rendu.');

  // L'absence d'identifiants Supabase est voulue ici : inutile d'alarmer dans le journal de build.
  const warn = console.warn;
  console.warn = (...args) => {
    if (args[0] !== 'Supabase credentials not configured') warn(...args);
  };

  return import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
}

function publicPage(template, app, page) {
  const { title, description } = app.pageSEO[page];
  const url = app.canonicalUrl(page);

  let html = setTitle(template, title);
  html = setMeta(html, 'name', 'description', description);
  html = setCanonical(html, url);
  html = setMeta(html, 'property', 'og:url', url);
  html = setMeta(html, 'property', 'og:title', title);
  html = setMeta(html, 'property', 'og:description', description);
  html = setMeta(html, 'name', 'twitter:title', title);
  html = setMeta(html, 'name', 'twitter:description', description);
  return html.replace(EMPTY_ROOT, () => `<div id="root" data-prerendered="${page}">${app.render(page)}</div>`);
}

/** Retire du modèle tout ce qui décrit l'accueil, et interdit l'indexation. */
function neutralPage(template, title) {
  const html = template
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/<link rel="canonical"[^>]*>/g, '')
    .replace(/<meta property="og:[^>]*>/g, '')
    .replace(/<meta name="(?:description|keywords|author|googlebot|ICBM|geo\.|twitter:)[^>]*>/g, '')
    .replace(/\n\s*\n/g, '\n');
  return setMeta(setTitle(html, title), 'name', 'robots', 'noindex');
}

function checkPublicPage(html, page, url) {
  const expectOne = {
    'balise <title>': /<title>/g,
    'meta description': /<meta name="description"/g,
    'balise canonical': /<link rel="canonical"/g,
    'titre <h1>': /<h1[ >]/g,
  };
  for (const [label, pattern] of Object.entries(expectOne)) {
    if (count(html, pattern) !== 1) fail(`${page} : ${count(html, pattern)} ${label}, au lieu d'une.`);
  }
  if (!html.includes(`<link rel="canonical" href="${url}" />`)) fail(`${page} : canonical inattendue.`);
  if (html.includes('Page introuvable')) fail(`${page} est dans src/lib/seo.ts mais n'a pas de route dans src/App.tsx.`);
}

function checkNeutralPage(html, file) {
  if (/canonical|ld\+json|og:|twitter:/.test(html)) fail(`${file} contient encore des balises de l'accueil.`);
  if (!html.includes('<meta name="robots" content="noindex" />')) fail(`${file} doit être en noindex.`);
}

/**
 * Netlify répond 404 à toute URL sans fichier ni règle. Chaque route de l'application doit donc
 * être soit prérendue, soit déclarée dans netlify.toml ; et aucune règle ne doit viser une route disparue.
 */
async function checkRoutes(publicPages) {
  const source = await readFile(path.join(root, 'src/App.tsx'), 'utf8');
  const config = await readFile(path.join(root, 'netlify.toml'), 'utf8');

  const routes = [...source.matchAll(/<Route\s+path="([^"]+)"/g)].map((match) => match[1]).filter((route) => route !== '*');
  if (count(source, /<Route\b/g) !== routes.length + 1) fail('une route de src/App.tsx a une forme non reconnue par ce contrôle.');

  const rules = config
    .split(/^\s*\[\[/m)
    .filter((block) => block.startsWith('redirects]]'))
    .map((block) => ({ from: block.match(/^\s*from = "([^"]+)"/m)?.[1], to: block.match(/^\s*to = "([^"]+)"/m)?.[1] }));

  for (const route of routes) {
    if (!publicPages.includes(route) && !rules.some((rule) => rule.from === route)) {
      fail(`la route ${route} renverrait une 404. Ajoute-la à src/lib/seo.ts (page publique) ou à netlify.toml (page privée).`);
    }
  }
  for (const rule of rules) {
    if (rule.to === '/app.html' && !routes.includes(rule.from)) {
      fail(`netlify.toml déclare ${rule.from}, qui n'existe pas dans src/App.tsx.`);
    }
  }
  return routes;
}

try {
  const template = await readFile(path.join(dist, 'index.html'), 'utf8');
  if (count(template, new RegExp(EMPTY_ROOT, 'g')) !== 1) fail('dist/index.html inattendu : lance `npm run build`.');

  const app = await loadRenderer();
  const publicPages = Object.keys(app.pageSEO);
  const routes = await checkRoutes(publicPages);
  const files = new Map();

  for (const page of publicPages) {
    const html = publicPage(template, app, page);
    checkPublicPage(html, page, app.canonicalUrl(page));
    files.set(page === '/' ? 'index.html' : `${page.slice(1)}.html`, html);
  }

  const shell = neutralPage(template, app.defaultSEO.title);
  // Sans data-prerendered : l'application remplace ce contenu par la bonne page si l'URL lui est connue.
  const notFound = neutralPage(template, app.notFoundTitle)
    .replace(EMPTY_ROOT, () => `<div id="root">${app.render('/404')}</div>`);
  if (!notFound.includes('Page introuvable')) fail('404.html ne contient pas la page NotFound.');
  for (const [file, html] of [['app.html', shell], ['404.html', notFound]]) {
    checkNeutralPage(html, file);
    files.set(file, html);
  }

  for (const [file, html] of files) {
    if (/supabase\.co|eyJ[\w-]{10}/.test(html)) fail(`${file} contient une adresse ou une clé Supabase.`);
    await writeFile(path.join(dist, file), html);
  }

  console.log(`✓ ${publicPages.length} pages publiques prérendues, app.html et 404.html créés, ${routes.length} routes vérifiées`);
} finally {
  await rm(ssrDir, { recursive: true, force: true });
}
