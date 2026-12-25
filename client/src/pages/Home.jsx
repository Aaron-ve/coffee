import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { heroCopy, heritage, philosophy, experienceSteps } from '../data/siteContent.js';
import { useSiteData } from '../context/SiteDataContext.jsx';
import { sampleMenu } from '../data/sampleMenu.js';
import { sampleGallery } from '../data/sampleGallery.js';
import SectionHeading from '../components/SectionHeading.jsx';
import Reveal from '../components/Reveal.jsx';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

const photos = {
  // Bold, dark moody roasting aesthetic default (can be overridden by admin via upload or URL link).
  hero: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=2400&q=90',
  origin: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=88',
  cup: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1100&q=88',
  beans: 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?auto=format&fit=crop&w=1100&q=88',
  ceremony: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1800&q=88',
  interior: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1800&q=88',
};

function Image({ src, alt, className = '' }) {
  return <div className={`overflow-hidden ${className}`}><img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1400ms] ease-out hover:scale-[1.045]" /></div>;
}

function Hero() {
  const { getContent } = useSiteData();
  const [videoFailed, setVideoFailed] = useState(false);
  const hero = getContent('hero', { title: heroCopy.headline, body: heroCopy.body });
  const activeVideo = hero.videoUrl && !videoFailed ? hero.videoUrl : null;
  const posterImage = hero.imageUrl || photos.hero;

  return (
    <section className="buna-hero relative min-h-[94svh] md:min-h-[100svh] overflow-hidden bg-[#0e0a07] text-cream">
      {activeVideo ? (
        <video
          key={activeVideo}
          className="absolute inset-0 h-full w-full object-cover buna-hero-image brightness-[0.72] contrast-[1.08]"
          autoPlay muted loop playsInline preload="metadata"
          poster={posterImage}
          onError={() => setVideoFailed(true)}
          aria-label="Buna Coffee homepage background video"
        >
          <source src={activeVideo} />
        </video>
      ) : (
        <img
          src={posterImage}
          alt="Dark roasted Ethiopian coffee crafted in a moody roastery setting"
          className="absolute inset-0 h-full w-full object-cover buna-hero-image brightness-[0.68] contrast-[1.12] saturate-[0.92]"
          fetchPriority="high"
        />
      )}

      {/* Dramatic moody industrial overlays inspired by artisan coffee roasteries */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(14,10,7,0.28)_0%,rgba(14,10,7,0.82)_100%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0e0a07] via-transparent to-[#0e0a07]/65" />

      <div className="relative z-10 mx-auto flex min-h-[94svh] md:min-h-[100svh] max-w-[1440px] flex-col items-center justify-center px-6 pb-20 pt-36 text-center md:px-14">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .75 }}
          className="mb-8 inline-flex items-center gap-4 border border-[#c49a5a]/45 bg-[#0e0a07]/55 px-5 py-2 text-[10px] uppercase tracking-[.38em] text-[#e0bd88] backdrop-blur-sm md:text-xs"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#c49a5a]" />
          {heroCopy.eyebrow}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: .1, ease: [.2,.8,.2,1] }}
          className="max-w-5xl whitespace-pre-line font-display text-[clamp(3.4rem,8.4vw,8.2rem)] leading-[.92] tracking-[-.05em] text-[#fbf5e9] drop-shadow-[0_6px_32px_rgba(0,0,0,0.55)]"
        >
          {hero.title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .9, delay: .28 }}
          className="mt-8 max-w-xl text-sm leading-7 text-[#f4eadd]/85 md:text-base"
        >
          {hero.body}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .9, delay: .4 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            to="/menu"
            className="group inline-flex items-center gap-4 bg-[#c39a5d] px-8 py-4 text-[11px] font-semibold uppercase tracking-[.22em] text-[#140e09] transition-colors hover:bg-[#f1e5d1]"
          >
            Explore the menu
            <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <Link
            to="/story"
            className="inline-flex items-center gap-3 border border-[#e0bd88]/45 bg-[#0e0a07]/45 px-8 py-4 text-[11px] uppercase tracking-[.22em] text-[#fbf5e9] backdrop-blur-sm transition-colors hover:border-[#c49a5a] hover:bg-[#c49a5a]/15"
          >
            Our story
          </Link>
        </motion.div>
      </div>

      {/* Bottom brass rule & anchor */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between border-t border-white/10 bg-[#0e0a07]/50 px-6 py-4 text-[9px] uppercase tracking-[.3em] text-white/65 backdrop-blur-sm md:px-14">
        <span>Roasted with heritage · Ethiopian Craft</span>
        <span className="hidden items-center gap-3 md:inline-flex"><span className="h-px w-10 bg-[#c49a5a]" /> Scroll to discover</span>
      </div>
    </section>
  );
}

function Intro() {
  return (
    <section className="bg-[#f5f0e7] px-6 py-24 md:px-14 md:py-36 lg:px-24">
      <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow mb-7">01 — The origin</p>
          <h2 className="font-display text-[clamp(2.8rem,5.4vw,5.5rem)] leading-[.98] tracking-[-.045em] text-[#241810]">A story that begins <em className="text-[#a77c46]">with a cup.</em></h2>
        </Reveal>
        <Reveal delay={.12} className="lg:col-span-5 lg:col-start-8">
          <p className="mb-7 text-base leading-8 text-[#62564a]">{heritage.body[0]}</p>
          <p className="mb-9 text-base leading-8 text-[#62564a]">{heritage.body[1]}</p>
          <Link to="/story" className="inline-flex items-center gap-4 border-b border-[#b58a53] pb-3 text-[10px] font-semibold uppercase tracking-[.24em] text-[#2a1b12] hover:text-[#a77c46]">Discover our heritage <ArrowUpRight size={15}/></Link>
        </Reveal>
      </div>
    </section>
  );
}

function OriginFeature() {
  return (
    <section className="bg-[#e9dfcf] px-6 py-16 md:px-14 md:py-24 lg:px-24">
      <div className="mx-auto grid max-w-[1400px] gap-4 md:grid-cols-12">
        <Image src={photos.origin} alt="Coffee beans and a freshly prepared cup" className="h-[420px] md:col-span-7 md:h-[680px]" />
        <div className="flex flex-col justify-between bg-[#21150f] p-8 text-[#f7efe2] md:col-span-5 md:p-12">
          <div><p className="eyebrow mb-10">The Ethiopian coffee tradition</p><h2 className="font-display text-4xl leading-tight md:text-6xl">More than a drink. <em className="text-[#c49a65]">A way to gather.</em></h2></div>
          <div className="mt-16"><p className="max-w-sm text-sm leading-7 text-white/65">From the first aroma of roasting beans to the final shared pour, coffee is an invitation to slow down and connect.</p><Link to="/experience" className="mt-8 inline-flex items-center gap-3 text-[10px] uppercase tracking-[.25em] text-[#d6b17b] hover:text-white">Experience the ritual <ArrowUpRight size={15}/></Link></div>
        </div>
      </div>
    </section>
  );
}

function Collection() {
  const featured = sampleMenu.filter((i) => i.isFeatured).slice(0, 3);
  const fallback = [
    { name: 'The slow pour', description: 'A considered cup, prepared with patience.', category: 'Coffee' },
    { name: 'The signature blend', description: 'A rich expression of Ethiopian coffee character.', category: 'Signature' },
    { name: 'A moment to savour', description: 'A little pause in the rhythm of the day.', category: 'Experience' },
  ];
  const items = featured.length ? featured : fallback;
  const imgs = [photos.cup, photos.beans, photos.origin];
  return (
    <section className="bg-[#f8f5ef] px-6 py-24 md:px-14 md:py-32 lg:px-24">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-14 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between">
          <div><p className="eyebrow mb-5">02 — Curated for you</p><h2 className="font-display text-5xl tracking-[-.04em] text-[#241810] md:text-7xl">The signature collection</h2></div>
          <Link to="/menu" className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[.24em] text-[#34251b] hover:text-[#a77c46]">View full menu <ArrowRight size={15}/></Link>
        </div>
        <div className="grid gap-7 md:grid-cols-3">
          {items.map((item, i) => <Reveal key={item.id || item.name} delay={i * .1}><Link to="/menu" className="group block"><div className="relative overflow-hidden bg-[#e8dfd1]"><Image src={imgs[i]} alt={item.name} className="aspect-[4/5] w-full"/><span className="absolute bottom-5 left-5 bg-[#f8f5ef]/90 px-4 py-2 text-[9px] uppercase tracking-[.22em] text-[#34251b]">{item.category || 'BUNA selection'}</span><span className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f5ef] text-[#241810] transition-transform group-hover:rotate-45"><ArrowUpRight size={17}/></span></div><div className="mt-6 flex items-start justify-between gap-4"><div><h3 className="font-display text-2xl text-[#241810] md:text-3xl">{item.name}</h3><p className="mt-2 max-w-xs text-sm leading-6 text-[#75695c]">{item.description}</p></div><span className="mt-1 text-[9px] tracking-[.2em] text-[#a77c46]">0{i+1}</span></div></Link></Reveal>)}
        </div>
      </div>
    </section>
  );
}

function Ceremony() {
  return (
    <section className="relative overflow-hidden bg-[#1d130e] text-[#f8f1e6]">
      <Image src={photos.ceremony} alt="Coffee being prepared and shared" className="absolute inset-0 h-full w-full opacity-25"/>
      <div className="absolute inset-0 bg-gradient-to-r from-[#1d130e] via-[#1d130e]/90 to-[#1d130e]/55"/>
      <div className="relative mx-auto grid max-w-[1400px] gap-16 px-6 py-24 md:px-14 md:py-32 lg:grid-cols-2 lg:px-24">
        <div><p className="eyebrow mb-7">03 — The ceremony</p><h2 className="font-display text-5xl leading-[1.02] tracking-[-.04em] md:text-7xl">An ancient ritual.<br/><em className="text-[#c49a65]">A timeless welcome.</em></h2><p className="mt-8 max-w-md text-sm leading-8 text-white/65">The Ethiopian coffee ceremony is a celebration of presence, generosity and togetherness. Every stage has its own rhythm.</p><Link to="/experience" className="mt-10 inline-flex items-center gap-4 border-b border-[#c49a65] pb-3 text-[10px] uppercase tracking-[.24em] text-[#e0bd88]">Discover the ceremony <ArrowUpRight size={15}/></Link></div>
        <div className="grid grid-cols-2 gap-px self-end bg-white/15">{experienceSteps.map((step,i)=><div key={step.title} className="bg-[#21160f]/90 p-6 md:p-9"><span className="font-display text-3xl text-[#c49a65]">0{i+1}</span><h3 className="mt-5 font-display text-xl text-white md:text-2xl">{step.title}</h3></div>)}</div>
      </div>
    </section>
  );
}

function House() {
  return <section className="bg-[#e9dfcf] px-6 py-16 md:px-14 md:py-24 lg:px-24"><div className="mx-auto grid max-w-[1400px] gap-5 md:grid-cols-12"><div className="flex min-h-[360px] flex-col justify-between bg-[#c8ad88] p-8 md:col-span-4 md:p-11"><p className="text-[10px] uppercase tracking-[.28em] text-[#4b3828]">A place to belong</p><h2 className="font-display text-4xl leading-tight text-[#241810] md:text-5xl">Come for the coffee. Stay for the feeling.</h2><Link to="/contact" className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[.22em] text-[#241810]">Find your way here <ArrowUpRight size={15}/></Link></div><Image src={photos.interior} alt="Warm contemporary coffee house interior" className="min-h-[360px] md:col-span-8"/></div></section>;
}

export default function Home() {
  useDocumentMeta(null, 'BUNA COFFEE: an elevated Ethiopian coffee experience, rooted in heritage and crafted for the world.');
  return <><Hero/><Intro/><OriginFeature/><Collection/><Ceremony/><House/></>;
}
