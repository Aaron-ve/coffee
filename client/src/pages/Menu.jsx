import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, Star } from 'lucide-react';
import { fetchMenu } from '../services/menuService.js';
import PlaceholderImage from '../components/PlaceholderImage.jsx';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

const formatEtb = (value) =>
  value == null ? 'Price to be confirmed' : `${new Intl.NumberFormat('en-ET').format(value)} ETB`;

function ProductCard({ item, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="group flex flex-col text-left bg-ivory border border-cream/70 hover:border-gold/60 transition-colors focus-visible:outline-none"
      aria-label={`${item.name}, ${formatEtb(item.priceEtb)}${item.isAvailable ? '' : ', unavailable'}`}
    >
      <PlaceholderImage src={item.imageUrl} tone="cream" alt={item.name} label={item.category} className="aspect-[4/3] w-full" />
      <div className="flex flex-col gap-3 p-6 flex-1">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-2xl leading-snug">{item.name}</h3>
          {item.isFeatured && <Star size={16} className="text-gold shrink-0 mt-2" aria-label="Featured" />}
        </div>
        <p className="text-sm text-charcoal/70 leading-relaxed line-clamp-2">{item.description}</p>
        <div className="mt-auto pt-4 flex items-center justify-between text-sm">
          <span className="text-espresso font-medium">{formatEtb(item.priceEtb)}</span>
          <span className={`text-xs uppercase tracking-eyebrow ${item.isAvailable ? 'text-gold' : 'text-charcoal/50'}`}>
            {item.isAvailable ? 'Available' : 'Unavailable'}
          </span>
        </div>
      </div>
    </button>
  );
}

function ProductDialog({ item, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end md:items-center justify-center bg-charcoal/70 p-0 md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-title"
        className="relative bg-ivory w-full md:max-w-3xl max-h-[92svh] overflow-y-auto md:grid md:grid-cols-2"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-ivory/90 p-2 text-espresso"
          aria-label="Close details"
        >
          <X size={20} />
        </button>
        <PlaceholderImage src={item.imageUrl} tone="cream" alt={item.name} label={item.category} className="aspect-[4/3] md:aspect-auto md:h-full w-full" />
        <div className="p-8 md:p-10 flex flex-col gap-5">
          <p className="eyebrow">{item.category}</p>
          <h2 id="product-title" className="text-3xl md:text-4xl leading-tight">{item.name}</h2>
          <p className="text-charcoal/80 leading-relaxed">{item.description}</p>
          <dl className="grid grid-cols-2 gap-4 text-sm mt-2">
            <div>
              <dt className="text-charcoal/50 uppercase tracking-eyebrow text-[11px]">Price</dt>
              <dd className="text-espresso font-medium mt-1">{formatEtb(item.priceEtb)}</dd>
            </div>
            <div>
              <dt className="text-charcoal/50 uppercase tracking-eyebrow text-[11px]">Availability</dt>
              <dd className="mt-1">{item.isAvailable ? 'Available today' : 'Currently unavailable'}</dd>
            </div>
            {item.dietaryInfo && (
              <div className="col-span-2">
                <dt className="text-charcoal/50 uppercase tracking-eyebrow text-[11px]">Dietary</dt>
                <dd className="mt-1 capitalize">{item.dietaryInfo}</dd>
              </div>
            )}
          </dl>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Menu() {
  useDocumentMeta('Digital Menu', 'Browse the full BUNA COFFEE menu: coffee, espresso, tea, juices, bakery, and more.');
  const [state, setState] = useState({ status: 'loading', items: [], categories: [], source: null });
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchMenu({ signal: ctrl.signal })
      .then((r) => setState({ status: 'ready', ...r }))
      .catch((e) => { if (e.name !== 'AbortError') setState((s) => ({ ...s, status: 'error' })); });
    return () => ctrl.abort();
  }, []);

  const categories = useMemo(() => {
    const present = new Set(state.items.map((i) => i.category));
    return ['All', ...state.categories.filter((c) => present.has(c))];
  }, [state.items, state.categories]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.items.filter((i) => {
      if (category !== 'All' && i.category !== category) return false;
      if (!q) return true;
      return i.name.toLowerCase().includes(q) || (i.description ?? '').toLowerCase().includes(q);
    });
  }, [state.items, category, query]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const item of visible) {
      if (!map.has(item.category)) map.set(item.category, []);
      map.get(item.category).push(item);
    }
    return [...map.entries()];
  }, [visible]);

  return (
    <>
      <section className="pt-40 pb-12 px-6 md:px-12 lg:px-20 bg-espresso text-cream grain">
        <div className="container-wide">
          <p className="eyebrow mb-5">Digital Menu</p>
          <h1 className="font-display text-cream text-5xl md:text-6xl leading-tight">The Menu</h1>
          <p className="mt-5 max-w-xl text-cream/75 leading-relaxed">
            Prices are shown in Ethiopian birr (ETB). Availability can change during the day.
          </p>

          {state.source === 'sample' && (
            <p className="mt-6 inline-block text-xs uppercase tracking-eyebrow text-gold border border-gold/40 px-3 py-2">
              Showing sample menu. Live menu is not connected yet.
            </p>
          )}

          <div className="mt-10 flex flex-col md:flex-row gap-5 md:items-center">
            <label className="relative flex-1 max-w-md">
              <span className="sr-only">Search menu</span>
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cream/60" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search coffee, tea, bakery…"
                className="w-full bg-transparent border border-cream/30 pl-11 pr-4 py-3 text-sm placeholder:text-cream/50 focus:outline-none focus:border-gold"
              />
            </label>
          </div>

          <div className="mt-6 -mx-6 px-6 flex gap-2 overflow-x-auto pb-2 md:flex-wrap" role="tablist" aria-label="Categories">
            {categories.map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={category === c}
                type="button"
                onClick={() => setCategory(c)}
                className={`shrink-0 px-4 py-2 text-xs uppercase tracking-eyebrow border transition-colors ${
                  category === c ? 'bg-gold border-gold text-espresso' : 'border-cream/30 text-cream/80 hover:border-gold hover:text-gold'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 md:px-12 lg:px-20 py-16 bg-ivory min-h-[50svh]">
        <div className="container-wide">
          {state.status === 'loading' && (
            <div className="grid gap-6 md:grid-cols-3" aria-busy="true" aria-live="polite">
              {[0, 1, 2].map((i) => <div key={i} className="aspect-[4/5] bg-cream/60 animate-pulse" />)}
            </div>
          )}

          {state.status === 'error' && (
            <div role="alert" className="py-20 text-center">
              <p className="font-display text-3xl">The menu could not be loaded.</p>
              <p className="mt-3 text-charcoal/70">Please refresh the page or try again shortly.</p>
            </div>
          )}

          {state.status === 'ready' && visible.length === 0 && (
            <div className="py-20 text-center" role="status">
              <p className="font-display text-3xl">Nothing matches your search.</p>
              <button type="button" onClick={() => { setQuery(''); setCategory('All'); }} className="mt-6 text-sm uppercase tracking-eyebrow text-espresso border-b border-gold pb-1 hover:text-gold">
                Clear filters
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div key={`${category}-${query}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              {grouped.map(([cat, items]) => (
                <div key={cat} className="mb-20 last:mb-0">
                  <h2 className="text-3xl md:text-4xl mb-8 pb-4 border-b border-gold/40">{cat}</h2>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => <ProductCard key={item.id} item={item} onOpen={setSelected} />)}
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <AnimatePresence>
        {selected && <ProductDialog item={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </>
  );
}
