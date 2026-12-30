import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { SEO } from '../components/SEO';
import { notFoundTitle } from '../lib/seo';

// Adresse inconnue. Prérendue dans dist/404.html, que Netlify sert avec un code 404.
export function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <SEO title={notFoundTitle} />
      <div className="text-center">
        <SearchX className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h1 className="font-title text-3xl font-bold text-text mb-3">Page introuvable</h1>
        <p className="font-body text-gray-600 mb-6">
          Cette page n'existe pas ou a été déplacée.
        </p>
        <Link
          to="/"
          className="inline-block px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition font-body font-semibold"
        >
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}
