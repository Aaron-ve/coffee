import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

export default function NotFound() {
  useDocumentMeta('Page not found', 'This page could not be found.');
  return (
    <section className="min-h-[80svh] flex flex-col items-center justify-center text-center px-6 pt-32 bg-ivory">
      <p className="eyebrow mb-4">404</p>
      <h1 className="text-5xl md:text-6xl">This page has moved on.</h1>
      <p className="mt-5 text-charcoal/70 max-w-md">The page you are looking for could not be found.</p>
      <Link to="/" className="btn-primary mt-10">Return home</Link>
    </section>
  );
}
