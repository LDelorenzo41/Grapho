import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { canonicalUrl, defaultSEO, normalizePath, pageSEO } from '../lib/seo';

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  type?: string;
  image?: string;
}

export function SEO({ title, description, canonical, type, image }: SEOProps) {
  const location = useLocation();
  const path = normalizePath(location.pathname);
  
  const currentPageSEO = pageSEO[path];
  
  const seo = {
    title: title || currentPageSEO?.title || defaultSEO.title,
    description: description || currentPageSEO?.description || defaultSEO.description,
    canonical: canonical || canonicalUrl(path),
    type: type || defaultSEO.type,
    image: image || defaultSEO.image,
  };

  useEffect(() => {
    // Update title
    document.title = seo.title;
    
    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', seo.description);
    }
    
    // Update canonical
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) {
      canonicalLink.setAttribute('href', seo.canonical);
    }
    
    // Update Open Graph
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDescription = document.querySelector('meta[property="og:description"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    const ogType = document.querySelector('meta[property="og:type"]');
    
    if (ogTitle) ogTitle.setAttribute('content', seo.title);
    if (ogDescription) ogDescription.setAttribute('content', seo.description);
    if (ogUrl) ogUrl.setAttribute('content', seo.canonical);
    if (ogType) ogType.setAttribute('content', seo.type);
    
    // Update Twitter Card
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    
    if (twitterTitle) twitterTitle.setAttribute('content', seo.title);
    if (twitterDescription) twitterDescription.setAttribute('content', seo.description);
    
  }, [seo.title, seo.description, seo.canonical, seo.type]);

  return null;
}
