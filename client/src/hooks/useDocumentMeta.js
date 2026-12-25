import { useEffect } from 'react';

// Sets page title and meta description per route (lightweight SEO without an extra dependency).
export function useDocumentMeta(title, description) {
  useEffect(() => {
    const fullTitle = title ? `${title} | BUNA COFFEE` : 'BUNA COFFEE';
    document.title = fullTitle;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);
}
