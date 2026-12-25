import { Link } from 'react-router-dom';
import { brand } from '../data/siteContent.js';
import { useSiteData } from '../context/SiteDataContext.jsx';

export default function Footer() {
  const { contact, site } = useSiteData();
  return (
    <footer className="bg-espresso text-cream/80 px-6 md:px-12 lg:px-20 pt-20 pb-10">
      <div className="container-wide grid gap-14 md:grid-cols-3">
        <div className="flex flex-col gap-5">
          {site?.logoUrl ? (
            <img src={site.logoUrl} alt={site.name || brand.name} className="h-10 w-auto object-contain self-start" />
          ) : (
            <p className="font-display text-2xl text-cream tracking-[0.2em]">{site?.name || 'BUNA'}</p>
          )}
          <p className="text-sm leading-relaxed max-w-xs">{brand.statement}</p>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-3 text-sm">
          <p className="eyebrow mb-2">Explore</p>
          <Link to="/story" className="hover:text-gold">Our Story</Link>
          <Link to="/experience" className="hover:text-gold">Coffee Ceremony</Link>
          <Link to="/menu" className="hover:text-gold">Digital Menu</Link>
          <Link to="/gallery" className="hover:text-gold">Gallery</Link>
          <Link to="/contact" className="hover:text-gold">Contact</Link>
        </nav>

        <div className="flex flex-col gap-3 text-sm">
          <p className="eyebrow mb-2">Visit</p>
          <p>{contact.address || 'Address to be confirmed'}</p>
          <p>{contact.phone || 'Phone to be confirmed'}</p>
          <p>{contact.email || 'Email to be confirmed'}</p>
        </div>
      </div>

      <div className="container-wide mt-16 pt-6 border-t border-cream/15 flex flex-col md:flex-row justify-between gap-3 text-xs text-cream/50">
        <p>© {new Date().getFullYear()} {site?.name || 'BUNA COFFEE'}. All rights reserved.</p>
        <p>{site?.footerTagline || 'Rooted in Ethiopia. Crafted for the world.'}</p>
      </div>
    </footer>
  );
}
