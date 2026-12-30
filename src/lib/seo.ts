// Titres et descriptions des pages publiques.
//
// Source unique, lue par le prérendu au build (src/entry-server.tsx) et par <SEO /> dans
// le navigateur : le HTML servi et la page après JavaScript portent les mêmes balises.
// Une page listée dans `pageSEO` est prérendue ; elle doit avoir sa route dans App.tsx.

export const SITE_URL = 'https://philippinecornet.com';

export interface PageSEO {
  title: string;
  description: string;
}

export const defaultSEO = {
  title: 'Philippine Cornet - Graphothérapeute à Chargé (37)',
  description: 'Graphothérapeute certifiée à Chargé près d\'Amboise. remédiation de l\'écriture pour enfants, adolescents et adultes.',
  image: 'https://philippinecornet.com/og-image.jpg',
  type: 'website',
};

export const notFoundTitle = 'Page introuvable | Philippine Cornet Graphothérapeute';

export const pageSEO: Record<string, PageSEO> = {
  '/': {
    title: 'Philippine Cornet - Graphothérapeute à Chargé (37) | remédiation de l\'écriture',
    description: 'Graphothérapeute certifiée à Chargé près d\'Amboise (37). remédiation de l\'écriture pour enfants, adolescents et adultes. Bilan graphomoteur, séances personnalisées.',
  },
  '/methode': {
    title: 'La Méthode de Graphothérapie | Philippine Cornet Graphothérapeute',
    description: 'Découvrez la méthode de graphothérapie : remédiation de l\'écriture pour enfants, adolescents et adultes. Bilan initial, séances de remédiation et suivi personnalisé à Chargé (37).',
  },
  '/tarifs': {
    title: 'Tarifs Graphothérapie - Bilan et Séances | Philippine Cornet',
    description: 'Tarifs des séances de graphothérapie à Chargé (37) : premier rendez-vous 30€, séance de remédiation 50€. Informations sur le remboursement par les mutuelles.',
  },
  '/faq': {
    title: 'FAQ Graphothérapie - Questions Fréquentes | Philippine Cornet',
    description: 'Réponses aux questions fréquentes sur la graphothérapie : âge minimum, remboursement, prescription médicale, différence avec ergothérapie.',
  },
  '/contact': {
    title: 'Contact et Prise de RDV | Philippine Cornet Graphothérapeute Chargé',
    description: 'Prenez rendez-vous avec Philippine Cornet, graphothérapeute à Chargé (37). Consultations mercredi, jeudi et samedi. Cabinet accessible PMR près d\'Amboise.',
  },
  '/mentions-legales': {
    title: 'Mentions Légales | Philippine Cornet Graphothérapeute',
    description: 'Mentions légales du site philippinecornet.com - Cabinet de graphothérapie.',
  },
  '/politique-confidentialite': {
    title: 'Politique de Confidentialité | Philippine Cornet Graphothérapeute',
    description: 'Politique de confidentialité et protection des données personnelles du cabinet de graphothérapie Philippine Cornet.',
  },
};

/** `/tarifs/` et `/tarifs` sont la même page : on garde la forme sans slash final. */
export function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}

export function canonicalUrl(pathname: string): string {
  return `${SITE_URL}${normalizePath(pathname)}`;
}
