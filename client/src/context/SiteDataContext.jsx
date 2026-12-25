import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiGet } from '../services/api.js';
import { contactInfo as fallbackContact, openingHours as fallbackHours } from '../data/siteContent.js';

// Site-wide editable data (contact details, opening hours, copy blocks) loaded from the API.
// If the API is unreachable, pages use the built-in defaults, so the site never breaks.
const SiteDataContext = createContext(null);

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Monday first
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const formatHours = (row) => {
  if (!row) return '';
  if (row.isClosed) return 'Closed';
  if (row.opensAt && row.closesAt) return `${row.opensAt} – ${row.closesAt}`;
  return '';
};

export function SiteDataProvider({ children }) {
  const [raw, setRaw] = useState({ settings: null, hours: null, content: null, loaded: false });

  useEffect(() => {
    const ctrl = new AbortController();
    const { signal } = ctrl;
    Promise.allSettled([
      apiGet('/settings', { signal }),
      apiGet('/hours', { signal }),
      apiGet('/content', { signal }),
    ]).then(([settings, hours, content]) => {
      if (signal.aborted) return;
      setRaw({
        settings: settings.status === 'fulfilled' ? settings.value.values : null,
        hours: hours.status === 'fulfilled' ? hours.value.items : null,
        content: content.status === 'fulfilled' ? content.value.items : null,
        loaded: true,
      });
    });
    return () => ctrl.abort();
  }, []);

  const value = useMemo(() => {
    const s = raw.settings;
    const contact = s
      ? {
          phone: s['contact.phone'] || '',
          email: s['contact.email'] || '',
          address: s['contact.address'] || '',
          mapsEmbedUrl: s['contact.mapsEmbedUrl'] || '',
          social: {
            instagram: s['social.instagram'] || '',
            facebook: s['social.facebook'] || '',
            tiktok: s['social.tiktok'] || '',
          },
        }
      : fallbackContact;

    const hourRows = raw.hours;
    const hours = hourRows
      ? DAY_ORDER.map((dow) => ({
          day: DAY_NAMES[dow],
          hours: formatHours(hourRows.find((h) => h.dayOfWeek === dow)),
        }))
      : fallbackHours;

    // Returns editable copy for a content key, falling back to built-in defaults for any empty field.
    const getContent = (key, fallback = {}) => {
      const row = raw.content?.[key];
      return {
        ...fallback,
        ...(row?.title ? { title: row.title } : {}),
        ...(row?.body ? { body: row.body } : {}),
        ...(row?.imageUrl ? { imageUrl: row.imageUrl } : {}),
        ...(row?.videoUrl ? { videoUrl: row.videoUrl } : {}),
      };
    };

    const site = {
      name: s?.['site.name'] || 'BUNA',
      logoUrl: s?.['site.logoUrl'] || '',
      faviconUrl: s?.['site.faviconUrl'] || '',
      announcement: s?.['site.announcement'] || '',
      footerTagline: s?.['site.footerTagline'] || 'Rooted in Ethiopia. Crafted for the world.',
    };

    const seo = {
      title: s?.['seo.title'] || '',
      description: s?.['seo.description'] || '',
      canonicalUrl: s?.['seo.canonicalUrl'] || '',
      ogImageUrl: s?.['seo.ogImageUrl'] || '',
      robots: s?.['seo.robots'] || 'index, follow',
    };

    return { contact, hours, site, seo, getContent, loaded: raw.loaded };
  }, [raw]);

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used inside SiteDataProvider');
  return ctx;
}
