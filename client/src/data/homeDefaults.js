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

export const TEXT_SIZE_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
  { value: 'xl', label: 'Extra Large' },
  { value: 'display', label: 'Display (Biggest)' },
];

export const FONT_STYLE_OPTIONS = [
  { value: 'serif', label: 'Elegant Serif (Default)' },
  { value: 'serif-italic', label: 'Editorial Italic Serif' },
  { value: 'sans', label: 'Modern Clean Sans' },
  { value: 'sans-bold', label: 'Bold Uppercase Sans' },
];

export const TEXT_COLOR_OPTIONS = [
  { value: 'cream', label: 'Warm Ivory (Default)' },
  { value: 'white', label: 'Pure White' },
  { value: 'gold', label: 'Signature Gold / Brass' },
];

export function getHeadingClasses(section, isHero = false) {
  const sizeMap = isHero
    ? {
        sm: 'text-[clamp(2rem,4vw,3.4rem)]',
        md: 'text-[clamp(2.5rem,5vw,4.5rem)]',
        lg: 'text-[clamp(3rem,6.4vw,6.2rem)]',
        xl: 'text-[clamp(3.4rem,7.8vw,7.4rem)]',
        display: 'text-[clamp(3.8rem,9vw,8.6rem)]',
      }
    : {
        sm: 'text-[clamp(1.8rem,3vw,2.6rem)]',
        md: 'text-[clamp(2.2rem,3.8vw,3.4rem)]',
        lg: 'text-[clamp(2.6rem,4.6vw,4.6rem)]',
        xl: 'text-[clamp(3rem,5.4vw,5.4rem)]',
        display: 'text-[clamp(3.4rem,6.2vw,6.2rem)]',
      };

  const fontMap = {
    serif: 'font-display font-normal',
    'serif-italic': 'font-display italic font-normal',
    sans: 'font-sans font-semibold tracking-tight',
    'sans-bold': 'font-sans font-extrabold uppercase tracking-[0.06em]',
  };

  const colorMap = {
    cream: 'text-[#fbf5e9]',
    white: 'text-white',
    gold: 'text-[#e0bd88]',
  };

  const size = sizeMap[section?.headingSize] || sizeMap.lg;
  const font = fontMap[section?.fontStyle] || fontMap.serif;
  const color = section?.id === 'visit' ? 'text-[#110c08]' : (colorMap[section?.textColor] || colorMap.cream);

  return `${font} ${size} ${color}`;
}

export function getBodyClasses(section) {
  const sizeMap = {
    sm: 'text-xs md:text-sm',
    md: 'text-sm md:text-base',
    lg: 'text-base md:text-lg',
    xl: 'text-lg md:text-xl',
  };
  const fontMap = {
    sans: 'font-sans',
    serif: 'font-display',
    italic: 'font-display italic',
    'sans-bold': 'font-sans font-semibold',
  };
  const colorMap = {
    cream: 'text-[#fbf5e9]/90',
    white: 'text-white',
    gold: 'text-[#e0bd88]',
  };
  const size = sizeMap[section?.bodySize] || sizeMap.md;
  const font = fontMap[section?.bodyFontStyle] || fontMap.sans;
  const color = section?.id === 'visit' ? 'text-[#110c08]/85' : (colorMap[section?.bodyColor] || colorMap.cream);
  return `${font} ${size} ${color}`;
}

export function getHeadingStyle(section, isHero = false) {
  const sizeMap = isHero
    ? {
        sm: 'clamp(1.85rem, 3.6vw, 3rem)',
        md: 'clamp(2.4rem, 4.8vw, 4.2rem)',
        lg: 'clamp(3rem, 6.2vw, 5.8rem)',
        xl: 'clamp(3.6rem, 7.6vw, 7.2rem)',
        display: 'clamp(4rem, 9vw, 8.6rem)',
      }
    : {
        sm: 'clamp(1.6rem, 2.6vw, 2.2rem)',
        md: 'clamp(2.1rem, 3.6vw, 3.1rem)',
        lg: 'clamp(2.6rem, 4.6vw, 4.4rem)',
        xl: 'clamp(3.1rem, 5.5vw, 5.2rem)',
        display: 'clamp(3.5rem, 6.4vw, 6.2rem)',
      };

  const colorMap = {
    cream: '#fbf5e9',
    white: '#ffffff',
    gold: '#e0bd88',
  };

  const fontStyleKey = section?.fontStyle || 'serif';
  const isSans = fontStyleKey === 'sans' || fontStyleKey === 'sans-bold';
  const isBoldUpper = fontStyleKey === 'sans-bold';
  const isItalic = fontStyleKey === 'serif-italic';

  return {
    fontSize: sizeMap[section?.headingSize] || sizeMap.lg,
    fontFamily: isSans
      ? "'Inter', system-ui, -apple-system, sans-serif"
      : "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
    fontStyle: isItalic ? 'italic' : 'normal',
    fontWeight: isBoldUpper ? 800 : isSans ? 600 : 400,
    textTransform: isBoldUpper ? 'uppercase' : 'none',
    letterSpacing: isBoldUpper ? '0.06em' : isSans ? '-0.02em' : '-0.03em',
    color: section?.id === 'visit' ? '#110c08' : (colorMap[section?.textColor] || colorMap.cream),
  };
}

export function getBodyStyle(section) {
  const sizeMap = {
    sm: '0.8rem',
    md: '1rem',
    lg: '1.18rem',
    xl: '1.38rem',
  };
  const colorMap = {
    cream: 'rgba(251, 245, 233, 0.9)',
    white: '#ffffff',
    gold: '#e0bd88',
  };
  const fontKey = section?.bodyFontStyle || 'sans';
  const isSerif = fontKey === 'serif' || fontKey === 'italic';

  return {
    fontSize: sizeMap[section?.bodySize] || sizeMap.md,
    fontFamily: isSerif
      ? "'Cormorant Garamond', 'Playfair Display', Georgia, serif"
      : "'Inter', system-ui, -apple-system, sans-serif",
    fontStyle: fontKey === 'italic' ? 'italic' : 'normal',
    fontWeight: fontKey === 'sans-bold' ? 700 : 400,
    color: section?.id === 'visit' ? 'rgba(17, 12, 8, 0.85)' : (colorMap[section?.bodyColor] || colorMap.cream),
  };
}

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
    alignment: 'left',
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
