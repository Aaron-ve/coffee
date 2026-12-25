import { heroCopy, heritage } from './siteContent.js';

export const DEFAULT_HOME_PHOTOS = {
  hero: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=2400&q=90',
  roast: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1600&q=88',
  pour: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=88',
  beans: 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?auto=format&fit=crop&w=1200&q=88',
  espresso: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=1200&q=88',
  ceremony: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1800&q=88',
  house: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1800&q=88',
};

export const DEFAULT_HOME_SECTIONS = [
  {
    id: 'hero',
    label: 'Hero Banner',
    visible: true,
    eyebrow: heroCopy.eyebrow,
    heading: heroCopy.headline,
    description: heroCopy.body,
    imageUrl: '',
    videoUrl: '',
    overlayOpacity: 35,
    alignment: 'center',
    ctaLabel: 'Explore the menu',
    ctaHref: '/menu',
    secondaryCtaLabel: 'Our story',
    secondaryCtaHref: '/story',
  },
  {
    id: 'featured',
    label: 'Signature Pours (Featured Menu)',
    visible: true,
    eyebrow: '01 — Signature pours',
    heading: 'Crafted for bold taste.',
    description: '',
    ctaLabel: 'View full menu',
    ctaHref: '/menu',
  },
  {
    id: 'origin',
    label: 'Origin Story & Philosophy',
    visible: true,
    eyebrow: '02 — The philosophy',
    heading: 'A story that begins in the fire.',
    description: `${heritage.body[0]}\n\n${heritage.body[1]}`,
    imageUrl: '',
    ctaLabel: 'Read our full story',
    ctaHref: '/story',
  },
  {
    id: 'ceremony',
    label: 'Ceremony & Ritual Grid',
    visible: true,
    eyebrow: '03 — The ritual',
    heading: 'An ancient ceremony.\nModern precision.',
    description: 'Every stage carries its own heat, scent, and rhythm—honoring the timeless Ethiopian coffee gathering inside a bold, modern roastery space.',
    imageUrl: '',
    ctaLabel: 'Experience the ritual',
    ctaHref: '/experience',
  },
  {
    id: 'visit',
    label: 'Visit Callout',
    visible: true,
    eyebrow: '04 — Visit the house',
    heading: 'Come for the roast. Stay for the craft.',
    description: '',
    imageUrl: '',
    ctaLabel: 'Find us & hours',
    ctaHref: '/contact',
    secondaryCtaLabel: 'View gallery',
    secondaryCtaHref: '/gallery',
  },
];

export function mergeHomeSections(rawJson) {
  let parsed = null;
  if (typeof rawJson === 'string' && rawJson.trim()) {
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      parsed = null;
    }
  } else if (Array.isArray(rawJson)) {
    parsed = rawJson;
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    return DEFAULT_HOME_SECTIONS.map((s) => ({ ...s }));
  }

  const byId = new Map(DEFAULT_HOME_SECTIONS.map((d) => [d.id, d]));
  const result = [];
  for (const item of parsed) {
    const def = byId.get(item?.id);
    if (!def) continue;
    result.push({ ...def, ...item });
    byId.delete(item.id);
  }
  for (const remaining of byId.values()) {
    result.push({ ...remaining });
  }
  return result;
}
