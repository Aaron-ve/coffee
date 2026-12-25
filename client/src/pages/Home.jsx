import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { heroCopy, experienceSteps } from '../data/siteContent.js';
import { DEFAULT_HOME_PHOTOS as photos, mergeHomeSections } from '../data/homeDefaults.js';
import { getYouTubeEmbedUrl } from '../lib/videoUrl.js';
import { useSiteData } from '../context/SiteDataContext.jsx';
import { fetchMenu } from '../services/menuService.js';
import { sampleMenu } from '../data/sampleMenu.js';
import Reveal from '../components/Reveal.jsx';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

function MediaFrame({ src, alt, className = '' }) {
  return (
    <div className={`overflow-hidden bg-[#16110d] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover brightness-[0.86] contrast-[1.06] transition-transform duration-[1400ms] ease-out group-hover:scale-[1.045] hover:scale-[1.03]"
      />
    </div>
  );
}

/* 1. Full-bleed dark industrial roastery hero (editable via Website Builder OR Content -> Homepage hero) */
function Hero({ config }) {
  const { getContent } = useSiteData();
  const [videoFailed, setVideoFailed] = useState(false);
  const [ytReady, setYtReady] = useState(false);
  const legacyHero = getContent('hero', { title: heroCopy.headline, body: heroCopy.body });

  const title = config?.heading || legacyHero.title;
  const body = config?.description || legacyHero.body;
  const eyebrow = config?.eyebrow || heroCopy.eyebrow;
  const videoUrl = config?.videoUrl || legacyHero.videoUrl || '';
  const imageUrl = config?.imageUrl || legacyHero.imageUrl || photos.hero;
  const ytEmbed = getYouTubeEmbedUrl(videoUrl);
  const activeVideo = videoUrl && !ytEmbed && !videoFailed ? videoUrl : null;
  const overlayOpacity = Math.min(90, Math.max(0, Number(config?.overlayOpacity ?? 35))) / 100;
  const isLeft = config?.alignment !== 'center';

  useEffect(() => {
    setYtReady(false);
    if (!ytEmbed) return undefined;
    // Wait briefly so YouTube's title bar and spinner disappear before revealing the video.
    const t = setTimeout(() => setYtReady(true), 2200);
    return () => clearTimeout(t);
  }, [ytEmbed]);

  return (
    <section className="buna-hero relative min-h-[94svh] md:min-h-[100svh] overflow-hidden bg-[#0c0907] text-[#fbf5e9]">
      {/* Poster image stays visible while any video initializes so there is no flash or title bar */}
      <img
        src={imageUrl}
        alt="Dark roasted Ethiopian coffee crafted in a moody roastery setting"
        className={`absolute inset-0 h-full w-full object-cover ${ytEmbed || activeVideo ? '' : 'buna-hero-image'}`}
        fetchPriority="high"
      />

      {ytEmbed ? (
        <div
          className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700 ${
            ytReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <iframe
            src={ytEmbed}
            title="Buna Coffee homepage background video"
            className="absolute left-1/2 top-1/2 h-[68vw] min-h-[120%] w-[210vh] min-w-[120%] -translate-x-1/2 -translate-y-1/2 border-0"
            allow="autoplay; encrypted-media; picture-in-picture"
          />
        </div>
      ) : activeVideo ? (
        <video
          key={activeVideo}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay muted loop playsInline preload="metadata"
          poster={imageUrl}
          onError={() => setVideoFailed(true)}
          aria-label="Buna Coffee homepage background video"
        >
          <source src={activeVideo} />
        </video>
      ) : null}

      {/* Clean, directional scrim so left text is crisp while the right side of the video stays open */}
      <div className="pointer-events-none absolute inset-0 bg-[#0c0907]" style={{ opacity: overlayOpacity * 0.4 }} />
      <div
        className={`pointer-events-none absolute inset-0 ${
          isLeft
            ? 'bg-gradient-to-r from-[#0c0907]/85 via-[#0c0907]/35 to-transparent'
            : 'bg-gradient-to-b from-[#0c0907]/55 via-transparent to-[#0c0907]/75'
        }`}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0c0907]/80 to-transparent" />

      <div className={`relative z-10 mx-auto flex min-h-[94svh] md:min-h-[100svh] max-w-[1440px] flex-col justify-center px-6 pb-24 pt-36 md:px-14 lg:px-20 ${isLeft ? 'items-start text-left' : 'items-center text-center'}`}>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-7 inline-flex items-center gap-3 border border-[#c49a5a]/50 bg-[#0c0907]/55 px-4 py-2 text-[10px] font-medium uppercase tracking-[.34em] text-[#e0bd88] backdrop-blur-sm md:text-xs"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#c49a5a]" />
          {eyebrow}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
          className={`${isLeft ? 'max-w-2xl text-[clamp(3rem,6.4vw,6.2rem)]' : 'max-w-5xl text-[clamp(3.4rem,8.8vw,8.5rem)]'} whitespace-pre-line font-display leading-[.92] tracking-[-.045em] text-[#fbf5e9] [text-shadow:0_4px_28px_rgba(0,0,0,0.85)]`}
        >
          {title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.26 }}
          className="mt-7 max-w-md text-sm leading-7 text-[#fbf5e9]/95 [text-shadow:0_2px_14px_rgba(0,0,0,0.85)] md:text-base"
        >
          {body}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.38 }}
          className={`mt-10 flex flex-wrap gap-4 ${isLeft ? 'justify-start' : 'items-center justify-center'}`}
        >
          {config?.ctaLabel && (
            <Link
              to={config.ctaHref || '/menu'}
              className="group inline-flex items-center gap-4 bg-[#c49a5a] px-8 py-4 text-[11px] font-semibold uppercase tracking-[.24em] text-[#110c08] transition-colors hover:bg-[#fbf5e9]"
            >
              {config.ctaLabel}
              <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          )}
          {config?.secondaryCtaLabel && (
            <Link
              to={config.secondaryCtaHref || '/story'}
              className="inline-flex items-center gap-3 border border-[#e0bd88]/45 bg-[#0c0907]/50 px-8 py-4 text-[11px] font-medium uppercase tracking-[.24em] text-[#fbf5e9] backdrop-blur-sm transition-colors hover:border-[#c49a5a] hover:bg-[#c49a5a]/15"
            >
              {config.secondaryCtaLabel}
            </Link>
          )}
        </motion.div>
      </div>

      {/* Bottom brass strip */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between border-t border-[#c49a5a]/25 bg-[#0c0907]/70 px-6 py-4 text-[9px] uppercase tracking-[.32em] text-[#e0bd88]/80 backdrop-blur-sm md:px-14">
        <span>Roasted with heritage · Ethiopian Craft</span>
        <span className="hidden items-center gap-3 md:inline-flex">
          <span className="h-px w-10 bg-[#c49a5a]" /> Scroll to explore
        </span>
      </div>
    </section>
  );
}

/* 2. Dark high-contrast featured roasts / menu strip */
function FeaturedStrip({ config }) {
  const [items, setItems] = useState(() => sampleMenu.filter((i) => i.isFeatured).slice(0, 3));

  useEffect(() => {
    const controller = new AbortController();
    fetchMenu({ signal: controller.signal })
      .then((res) => {
        const featured = (res.items || []).filter((i) => i.isFeatured && i.isAvailable).slice(0, 3);
        const picks = featured.length ? featured : (res.items || []).slice(0, 3);
        if (picks.length) setItems(picks);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const fallbackImgs = [photos.pour, photos.beans, photos.espresso];

  return (
    <section className="border-t border-white/10 bg-[#120e0b] px-6 py-24 text-[#fbf5e9] md:px-14 md:py-32 lg:px-20">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-14 flex flex-col gap-6 border-b border-white/10 pb-10 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div>
            {config?.eyebrow && <p className="mb-4 text-[10px] font-medium uppercase tracking-[.35em] text-[#c49a5a]">{config.eyebrow}</p>}
            <h2 className="font-display text-[clamp(2.6rem,5vw,4.8rem)] leading-[.96] tracking-[-.04em] text-[#fbf5e9] whitespace-pre-line">
              {config?.heading || 'Crafted for bold taste.'}
            </h2>
            {config?.description && <p className="mt-4 max-w-xl text-sm leading-7 text-[#e9dfd2]/70">{config.description}</p>}
          </div>
          {config?.ctaLabel && (
            <Link
              to={config.ctaHref || '/menu'}
              className="inline-flex items-center gap-3 border border-[#c49a5a]/45 px-6 py-3 text-[10px] font-semibold uppercase tracking-[.24em] text-[#e0bd88] transition-colors hover:bg-[#c49a5a] hover:text-[#110c08]"
            >
              {config.ctaLabel} <ArrowRight size={14} />
            </Link>
          )}
        </div>

        <div className="grid gap-px bg-white/10 md:grid-cols-3">
          {items.map((item, i) => (
            <Reveal key={item.id || item.name} delay={i * 0.08}>
              <Link
                to="/menu"
                className="group flex h-full flex-col bg-[#16110d] transition-colors hover:bg-[#1d1610]"
              >
                <div className="relative overflow-hidden border-b border-white/10">
                  <MediaFrame
                    src={item.imageUrl || fallbackImgs[i % fallbackImgs.length]}
                    alt={item.name}
                    className="aspect-[4/3] w-full"
                  />
                  <span className="absolute left-4 top-4 border border-[#c49a5a]/40 bg-[#0c0907]/80 px-3 py-1.5 text-[9px] uppercase tracking-[.24em] text-[#e0bd88] backdrop-blur-sm">
                    {item.category || 'Buna House'}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-7">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="font-display text-2xl leading-tight text-[#fbf5e9] md:text-[1.75rem]">
                        {item.name}
                      </h3>
                      <span className="text-[10px] tracking-[.22em] text-[#c49a5a]">0{i + 1}</span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-[#e9dfd2]/65">
                      {item.description || 'Roasted and poured fresh to order.'}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-[10px] uppercase tracking-[.24em]">
                    <span className="text-[#c49a5a]">
                      {item.priceEtb != null ? `${item.priceEtb} ETB` : 'Ask in café'}
                    </span>
                    <span className="inline-flex items-center gap-2 text-[#fbf5e9]/80 transition-colors group-hover:text-[#e0bd88]">
                      Order <ArrowUpRight size={14} />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 3. Full-width dark split storytelling & origin bands */
function OriginStory({ config }) {
  const paragraphs = (config?.description || '').split(/\n\s*\n/).filter(Boolean);
  return (
    <section className="border-t border-white/10 bg-[#0c0907] text-[#fbf5e9]">
      <div className="mx-auto grid max-w-[1600px] lg:grid-cols-2">
        <div className="relative min-h-[420px] overflow-hidden border-b border-white/10 lg:min-h-[680px] lg:border-b-0 lg:border-r">
          <MediaFrame src={config?.imageUrl || photos.roast} alt="Roasted Ethiopian coffee beans close-up" className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0907]/70 via-transparent to-transparent" />
          <div className="absolute bottom-8 left-8 border border-[#c49a5a]/45 bg-[#0c0907]/75 px-4 py-2 text-[9px] uppercase tracking-[.32em] text-[#e0bd88] backdrop-blur-sm">
            Single-origin Ethiopian heritage
          </div>
        </div>

        <div className="flex flex-col justify-between bg-[#14100c] px-6 py-20 md:px-14 lg:px-20 lg:py-24">
          <Reveal>
            {config?.eyebrow && <p className="mb-6 text-[10px] font-medium uppercase tracking-[.35em] text-[#c49a5a]">{config.eyebrow}</p>}
            <h2 className="font-display text-[clamp(2.6rem,4.6vw,4.6rem)] leading-[.98] tracking-[-.04em] text-[#fbf5e9] whitespace-pre-line">
              {config?.heading || 'A story that begins in the fire.'}
            </h2>
            {paragraphs.map((p, idx) => (
              <p key={idx} className={`${idx === 0 ? 'mt-8 text-[#e9dfd2]/75' : 'mt-5 text-[#e9dfd2]/65'} max-w-lg text-sm leading-8 md:text-base`}>
                {p}
              </p>
            ))}
          </Reveal>

          <div className="mt-14 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
            <div>
              <p className="font-display text-3xl text-[#c49a5a]">100%</p>
              <p className="mt-1 text-[9px] uppercase tracking-[.22em] text-white/55">Ethiopian craft</p>
            </div>
            <div>
              <p className="font-display text-3xl text-[#c49a5a]">Fresh</p>
              <p className="mt-1 text-[9px] uppercase tracking-[.22em] text-white/55">Roasted daily</p>
            </div>
            <div>
              <p className="font-display text-3xl text-[#c49a5a]">03</p>
              <p className="mt-1 text-[9px] uppercase tracking-[.22em] text-white/55">Ceremony pours</p>
            </div>
          </div>

          {config?.ctaLabel && (
            <div className="mt-12">
              <Link
                to={config.ctaHref || '/story'}
                className="group inline-flex items-center gap-4 border-b border-[#c49a5a] pb-3 text-[10px] font-semibold uppercase tracking-[.28em] text-[#e0bd88] hover:text-white"
              >
                {config.ctaLabel} <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* 4. High-contrast ceremony / ritual grid with sharp copper borders */
function CeremonyGrid({ config }) {
  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-[#0f0b08] text-[#fbf5e9]">
      <img
        src={config?.imageUrl || photos.ceremony}
        alt="Coffee ceremony atmosphere"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover opacity-[0.16] contrast-[1.1]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0c0907] via-[#0c0907]/90 to-[#0c0907]/70" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-24 md:px-14 md:py-32 lg:px-20">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-5">
            {config?.eyebrow && <p className="mb-6 text-[10px] font-medium uppercase tracking-[.35em] text-[#c49a5a]">{config.eyebrow}</p>}
            <h2 className="font-display text-[clamp(2.8rem,5vw,4.8rem)] leading-[.96] tracking-[-.04em] text-[#fbf5e9] whitespace-pre-line">
              {config?.heading || 'An ancient ceremony.\nModern precision.'}
            </h2>
            {config?.description && (
              <p className="mt-7 max-w-md text-sm leading-8 text-[#e9dfd2]/70">{config.description}</p>
            )}
            {config?.ctaLabel && (
              <Link
                to={config.ctaHref || '/experience'}
                className="mt-10 inline-flex items-center gap-4 bg-[#c49a5a] px-7 py-4 text-[10px] font-semibold uppercase tracking-[.24em] text-[#110c08] transition-colors hover:bg-[#fbf5e9]"
              >
                {config.ctaLabel} <ArrowUpRight size={15} />
              </Link>
            )}
          </Reveal>

          <div className="grid gap-px bg-[#c49a5a]/25 sm:grid-cols-2 lg:col-span-7">
            {experienceSteps.map((step, i) => (
              <div
                key={step.title}
                className="flex flex-col justify-between bg-[#140f0b]/95 p-8 transition-colors hover:bg-[#1c150f]"
              >
                <span className="font-display text-4xl text-[#c49a5a]">0{i + 1}</span>
                <div className="mt-8">
                  <h3 className="font-display text-2xl text-[#fbf5e9]">{step.title}</h3>
                  {step.description && (
                    <p className="mt-2 text-xs leading-6 text-[#e9dfd2]/60">{step.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* 5. Bold visit / coffee house callout */
function VisitCallout({ config }) {
  return (
    <section className="border-t border-[#c49a5a]/25 bg-[#0c0907] px-6 py-20 text-[#fbf5e9] md:px-14 md:py-28 lg:px-20">
      <div className="mx-auto grid max-w-[1440px] gap-px bg-white/10 lg:grid-cols-12">
        <div className="flex flex-col justify-between bg-[#c49a5a] p-10 text-[#110c08] lg:col-span-5 lg:p-14">
          <div>
            {config?.eyebrow && <p className="text-[10px] font-semibold uppercase tracking-[.34em] text-[#110c08]/75">{config.eyebrow}</p>}
            <h2 className="mt-6 font-display text-[clamp(2.4rem,4vw,4rem)] leading-[.98] tracking-[-.04em] whitespace-pre-line">
              {config?.heading || 'Come for the roast. Stay for the craft.'}
            </h2>
            {config?.description && <p className="mt-4 text-sm leading-7 text-[#110c08]/80">{config.description}</p>}
          </div>
          <div className="mt-12 flex flex-wrap gap-3">
            {config?.ctaLabel && (
              <Link
                to={config.ctaHref || '/contact'}
                className="inline-flex items-center gap-3 bg-[#110c08] px-7 py-4 text-[10px] font-semibold uppercase tracking-[.24em] text-[#fbf5e9] transition-colors hover:bg-[#231912]"
              >
                {config.ctaLabel} <ArrowUpRight size={15} />
              </Link>
            )}
            {config?.secondaryCtaLabel && (
              <Link
                to={config.secondaryCtaHref || '/gallery'}
                className="inline-flex items-center gap-3 border border-[#110c08]/40 px-7 py-4 text-[10px] font-semibold uppercase tracking-[.24em] text-[#110c08] transition-colors hover:border-[#110c08]"
              >
                {config.secondaryCtaLabel}
              </Link>
            )}
          </div>
        </div>
        <div className="relative min-h-[340px] overflow-hidden lg:col-span-7 lg:min-h-[460px]">
          <MediaFrame src={config?.imageUrl || photos.house} alt="Dark contemporary coffee house interior" className="h-full w-full" />
        </div>
      </div>
    </section>
  );
}

const SECTION_COMPONENTS = {
  hero: Hero,
  featured: FeaturedStrip,
  origin: OriginStory,
  ceremony: CeremonyGrid,
  visit: VisitCallout,
};

export default function Home() {
  const { getContent, seo } = useSiteData();
  useDocumentMeta(seo?.title || null, seo?.description || 'BUNA COFFEE: an elevated Ethiopian coffee experience, rooted in heritage and crafted for the world.');

  const layout = getContent('home.layout', {});
  const sections = mergeHomeSections(layout?.body);

  return (
    <>
      {sections
        .filter((s) => s.visible)
        .map((s) => {
          const Component = SECTION_COMPONENTS[s.id];
          return Component ? <Component key={s.id} config={s} /> : null;
        })}
    </>
  );
}
