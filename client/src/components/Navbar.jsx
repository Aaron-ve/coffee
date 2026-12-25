import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { brand } from '../data/siteContent.js';
import { useSiteData } from '../context/SiteDataContext.jsx';

const links = [
  { to: '/story', label: 'Our Story' },
  { to: '/experience', label: 'Experience' },
  { to: '/menu', label: 'Menu' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar({ solid }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { site } = useSiteData();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        solid || open ? 'bg-espresso/95 backdrop-blur-sm shadow-[0_1px_0_rgba(183,138,74,0.2)]' : 'bg-transparent'
      }`}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <nav className="flex items-center justify-between px-6 md:px-12 lg:px-20 h-20" aria-label="Main">
        <Link to="/" className="font-display text-cream text-xl tracking-[0.2em] flex items-center gap-3" aria-label={`${site?.name || brand.name} home`}>
          {site?.logoUrl ? (
            <img src={site.logoUrl} alt={site.name || brand.name} className="h-8 w-auto object-contain" />
          ) : (
            site?.name || 'BUNA'
          )}
        </Link>

        <ul className="hidden lg:flex items-center gap-10">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={({ isActive }) =>
                  `text-xs uppercase tracking-eyebrow transition-colors hover:text-gold ${
                    isActive ? 'text-gold' : 'text-cream/85'
                  }`
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <Link to="/menu" className="hidden lg:inline-flex items-center gap-3 border border-[#c49a65]/70 px-5 py-3 text-[9px] uppercase tracking-[.22em] text-[#f2e5d1] transition-colors hover:bg-[#c49a65] hover:text-[#21140F]">
          Explore menu <ArrowUpRight size={14} />
        </Link>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden p-2 -mr-2 text-cream"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden fixed inset-0 top-20 bg-espresso px-6 pt-10 pb-12 overflow-y-auto"
          >
            <ul className="flex flex-col gap-8">
              {links.map((l, i) => (
                <motion.li
                  key={l.to}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i, duration: 0.4 }}
                >
                  <NavLink to={l.to} className="font-display text-3xl text-cream hover:text-gold">
                    {l.label}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
