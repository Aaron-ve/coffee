import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';

const setMetaTag = (attr, key, content) => {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

// Navbar turns solid once the user scrolls past the top of the page.
export default function SiteLayout() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { site, seo } = useSiteData();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    if (site?.faviconUrl) {
      let icon = document.querySelector('link[rel="icon"]');
      if (!icon) {
        icon = document.createElement('link');
        icon.setAttribute('rel', 'icon');
        document.head.appendChild(icon);
      }
      icon.setAttribute('href', site.faviconUrl);
    }
    if (seo?.robots) setMetaTag('name', 'robots', seo.robots);
    if (seo?.ogImageUrl) setMetaTag('property', 'og:image', seo.ogImageUrl);
    if (seo?.canonicalUrl) {
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', `${seo.canonicalUrl.replace(/\/$/, '')}${location.pathname}`);
    }
  }, [site?.faviconUrl, seo?.robots, seo?.ogImageUrl, seo?.canonicalUrl, location.pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:bg-gold focus:px-4 focus:py-2 focus:text-espresso"
      >
        Skip to content
      </a>
      {site?.announcement && (
        <div className="fixed inset-x-0 top-0 z-[55] bg-[#c49a5a] px-4 py-1.5 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-[#110c08]">
          {site.announcement}
        </div>
      )}
      <Navbar solid={scrolled} />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
