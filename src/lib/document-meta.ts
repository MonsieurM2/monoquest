import type { Route } from '../router';
import { getRouteMeta } from './meta';

function setMetaTag(attribute: 'name' | 'property', key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.setAttribute('content', content);
}

function removeMetaTag(attribute: 'name' | 'property', key: string): void {
  document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)?.remove();
}

// Met à jour titre, description, canonical, balises sociales et JSON-LD à chaque route.
export function applyRouteMeta(route: Route): void {
  const meta = getRouteMeta(route);

  document.title = meta.title;
  setMetaTag('name', 'description', meta.description);
  setMetaTag('name', 'robots', meta.robots);
  setMetaTag('property', 'og:title', meta.title);
  setMetaTag('property', 'og:description', meta.description);
  setMetaTag('property', 'og:type', meta.type);
  setMetaTag('property', 'og:url', meta.canonical ?? '');
  setMetaTag('property', 'og:image', meta.image);
  setMetaTag('property', 'og:image:type', 'image/png');
  setMetaTag('property', 'og:image:width', String(meta.imageWidth));
  setMetaTag('property', 'og:image:height', String(meta.imageHeight));
  setMetaTag('property', 'og:image:alt', meta.imageAlt);
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', meta.title);
  setMetaTag('name', 'twitter:description', meta.description);
  setMetaTag('name', 'twitter:image', meta.image);
  setMetaTag('name', 'twitter:image:alt', meta.imageAlt);

  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (meta.canonical) {
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.append(link);
    }
    link.href = meta.canonical;
  } else {
    link?.remove();
    removeMetaTag('property', 'og:url');
  }

  let jsonLd = document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
  if (meta.jsonLd) {
    if (!jsonLd) {
      jsonLd = document.createElement('script');
      jsonLd.type = 'application/ld+json';
      document.head.append(jsonLd);
    }
    jsonLd.textContent = JSON.stringify(meta.jsonLd);
  } else {
    jsonLd?.remove();
  }
}
