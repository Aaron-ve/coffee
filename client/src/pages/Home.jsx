import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import { heroCopy, heritage, philosophy, experienceSteps } from '../data/siteContent.js';
import { useSiteData } from '../context/SiteDataContext.jsx';
import { sampleMenu } from '../data/sampleMenu.js';
import { sampleGallery } from '../data/sampleGallery.js';
import SectionHeading from '../components/SectionHeading.jsx';
import Reveal from '../components/Reveal.jsx';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

const photos = {
  hero: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=2400&q=90',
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
  const hero = getContent('hero', { title: heroCopy.headline, body: heroCopy.body });
  return (
    <section className="buna-hero relative min-h-[92svh] md:min-h-[100svh] overflow-hidden bg-espresso text-cream">
      {hero.videoUrl ? (
        <video
          className="absolute inset-0 h-full w-full object-cover buna-hero-image"
          autoPlay muted loop playsInline preload="metadata"
          poster={hero.imageUrl || photos.hero}
          aria-label="Buna Coffee homepage background video"
        >
          <source src={hero.videoUrl} />
        </video>
      ) : (
        <img src={hero.imageUrl || photos.hero} alt="Freshly brewed Ethiopian coffee in a warm café setting" className="absolute inset-0 h-full w-full object-cover buna-hero-image" fetchPriority="high" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-[#120d09]/90 via-[#120d09]/55 to-[#120d09]/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#120d09]/75 via-transparent to-[#120d09]/20" />
      <div className="relative z-10 mx-auto flex min-h-[92svh] md:min-h-[100svh] max-w-[1600px] items-end px-6 pb-16 pt-36 md:px-14 md:pb-24 lg:px-24">
        <div className="max-w-4xl">
          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8 }} className="mb-7 flex items-center gap-4 text-[10px] uppercase tracking-[.38em] text-[#d9b77e] md:text-xs">
            <span className="h-px w-12 bg-[#c49a5a]" /> {heroCopy.eyebrow}
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: .12, ease: [.2,.8,.2,1] }} className="max-w-4xl whitespace-pre-line font-display text-[clamp(3.6rem,8.8vw,8.4rem)] leading-[.92] tracking-[-.055em] text-[#fbf5e9]">
            {hero.title}
          </motion.h1>
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9, delay: .35 }} className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-md text-sm leading-7 text-[#f4eadd]/80 md:text-base">{hero.body}</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/menu" className="group inline-flex items-center gap-5 bg-[#c39a5d] px-6 py-4 text-[10px] font-semibold uppercase tracking-[.2em] text-[#1b120c] transition-colors hover:bg-[#f1e5d1]">Explore the menu <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" /></Link>
              <Link to="/story" className="inline-flex items-center gap-3 border border-white/35 px-6 py-4 text-[10px] uppercase tracking-[.2em] text-white transition-colors hover:border-[#c39a5d] hover:text-[#d9b77e]">Our story</Link>
            </div>
          </motion.div>
        </div>
      </div>
      <div className="absolute bottom-8 right-8 z-10 hidden items-center gap-4 text-[9px] uppercase tracking-[.28em] text-white/65 md:flex"><span className="h-px w-14 bg-white/50" /> Scroll to discover</div>
      <div className="absolute right-8 top-1/2 z-10 hidden -translate-y-1/2 [writing-mode:vertical-rl] text-[9px] uppercase tracking-[.35em] text-white/60 lg:block">A taste of Ethiopia · Since the beginning</div>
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
