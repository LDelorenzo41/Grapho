import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { normalizePath } from './lib/seo';
import './index.css';

const rootElement = document.getElementById('root')!;
const prerenderedPage = rootElement.dataset.prerendered;

// Page demandée par le nom de son fichier (/index.html, /tarifs.html) : on rétablit son adresse.
if (prerenderedPage && window.location.pathname.endsWith('.html')) {
  const { search, hash } = window.location;
  window.history.replaceState(null, '', prerenderedPage + search + hash);
}

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Page publique prérendue : React reprend le HTML déjà affiché, sans le reconstruire.
// Partout ailleurs (coquille des espaces privés, 404, développement) : rendu complet.
if (prerenderedPage === normalizePath(window.location.pathname)) {
  hydrateRoot(rootElement, app);
} else {
  createRoot(rootElement).render(app);
}
