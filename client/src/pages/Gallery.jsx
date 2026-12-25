import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import PlaceholderImage from '../components/PlaceholderImage.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Reveal from '../components/Reveal.jsx';
import { fetchGallery } from '../services/menuService.js';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

const TONES = ['coffee', 'cream', 'gold', 'espresso'];

export default function Gallery() {
  useDocumentMeta('Gallery', 'Coffee, café interiors, food, and the coffee ceremony at BUNA COFFEE.');
  const [state, setState] = useState({ status: 'loading', items: [] });
  const [active, setActive] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchGallery({ signal: ctrl.signal })
      .then((r) => setState({ status: 'ready', items: r.items, source: r.source }))
      .catch((e) => { if (e.name !== 'AbortError') setState({ status: 'error', items: [] }); });
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e) => e.key === 'Escape' && setActive(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  return (
    <>
      <section className="pt-40 pb-16 px-6 md:px-12 lg:px-20 bg-ivory">
        <div className="container-wide">
          <SectionHeading eyebrow="Gallery" title="Coffee, craft, and company" />
        </div>
      </section>

      <section className="px-6 md:px-12 lg:px-20 pb-32 bg-ivory">
        <div className="container-wide">
          {state.status === 'loading' && <p className="text-charcoal/60">Loading gallery…</p>}
          {state.status === 'error' && <p role="alert" className="text-charcoal/70">The gallery could not be loaded. Please refresh the page.</p>}
          {state.status === 'ready' && state.items.length === 0 && <p className="text-charcoal/70">New photographs are on their way.</p>}

          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 [&>*]:mb-5">
            {state.items.map((g, i) => (
              <Reveal key={g.id} delay={0.05 * (i % 3)}>
                <button
                  type="button"
                  onClick={() => setActive(g)}
                  className="block w-full text-left group focus-visible:outline-none"
                  aria-label={`View ${g.caption ?? g.alt}`}
                >
                  <PlaceholderImage
                    src={g.src}
                    tone={TONES[i % TONES.length]}
                    alt={g.alt}
                    label={g.caption}
                    className={`w-full transition-transform duration-700 group-hover:scale-[1.015] ${i % 3 === 1 ? 'aspect-[3/4]' : 'aspect-[4/5]'}`}
                  />
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {active && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={active.caption ?? active.alt}
            className="fixed inset-0 z-[70] bg-charcoal/95 flex items-center justify-center p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
          >
            <button
              type="button"
              onClick={() => setActive(null)}
              className="absolute top-5 right-5 text-cream p-2"
              aria-label="Close image"
              autoFocus
            >
              <X size={28} />
            </button>
            <PlaceholderImage src={active.src} tone="coffee" alt={active.alt} label={active.caption} className="w-full max-w-3xl aspect-[4/3]" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
