import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App.tsx';

export { canonicalUrl, defaultSEO, notFoundTitle, pageSEO } from './lib/seo';

/**
 * HTML d'une page, rendu pendant le build (voir scripts/prerender.mjs).
 * Les useEffect ne s'exécutent pas ici : ni session utilisateur, ni appel à Supabase.
 */
export function render(path: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={path}>
        <App />
      </StaticRouter>
    </StrictMode>
  );
}
