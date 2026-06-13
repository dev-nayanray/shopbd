'use client';

import { useEffect } from 'react';

interface SeoHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: string;
  ogUrl?: string;
  twitterCard?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  noIndex?: boolean;
}

/**
 * Client-side SEO head component.
 * Dynamically updates document title, meta tags, OG tags, Twitter cards,
 * and injects JSON-LD structured data scripts into <head>.
 */
export function SeoHead({
  title,
  description,
  keywords,
  canonicalUrl,
  ogTitle,
  ogDescription,
  ogImage,
  ogType,
  ogUrl,
  twitterCard,
  twitterTitle,
  twitterDescription,
  twitterImage,
  jsonLd,
  noIndex,
}: SeoHeadProps) {
  useEffect(() => {
    // Update document title
    if (title) {
      document.title = title;
    }

    // Helper to set or create a meta tag
    function setMeta(attr: string, attrValue: string, content: string) {
      let el = document.querySelector(`meta[${attr}="${attrValue}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    }

    // Basic meta tags
    if (description) {
      setMeta('name', 'description', description);
    }
    if (keywords) {
      setMeta('name', 'keywords', keywords);
    }

    // Robots
    if (noIndex) {
      setMeta('name', 'robots', 'noindex, nofollow');
    }

    // Canonical link
    if (canonicalUrl) {
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = canonicalUrl;
    }

    // Open Graph tags
    if (ogTitle) setMeta('property', 'og:title', ogTitle);
    if (ogDescription) setMeta('property', 'og:description', ogDescription);
    if (ogImage) setMeta('property', 'og:image', ogImage);
    if (ogType) setMeta('property', 'og:type', ogType);
    if (ogUrl) setMeta('property', 'og:url', ogUrl);

    // Twitter Card tags
    if (twitterCard) setMeta('name', 'twitter:card', twitterCard);
    if (twitterTitle) setMeta('name', 'twitter:title', twitterTitle);
    if (twitterDescription) setMeta('name', 'twitter:description', twitterDescription);
    if (twitterImage) setMeta('name', 'twitter:image', twitterImage);

    // JSON-LD structured data
    if (jsonLd) {
      // Remove any previous JSON-LD injected by SeoHead
      document.querySelectorAll('script[data-seo-jsonld]').forEach((s) => s.remove());

      const schemas = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      for (const schema of schemas) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-seo-jsonld', 'true');
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      }
    }

    // Cleanup: remove JSON-LD scripts on unmount
    return () => {
      document.querySelectorAll('script[data-seo-jsonld]').forEach((s) => s.remove());
    };
  }, [
    title,
    description,
    keywords,
    canonicalUrl,
    ogTitle,
    ogDescription,
    ogImage,
    ogType,
    ogUrl,
    twitterCard,
    twitterTitle,
    twitterDescription,
    twitterImage,
    jsonLd,
    noIndex,
  ]);

  // This component renders nothing visible
  return null;
}

export default SeoHead;
