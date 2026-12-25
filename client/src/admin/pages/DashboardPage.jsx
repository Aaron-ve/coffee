import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../../services/api.js';
import { PageHeader, Card, Spinner, Alert, EmptyState } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const ACTION_LABEL = {
  'auth.login': 'Signed in', 'auth.password_change': 'Changed password',
  'product.create': 'Added product', 'product.update': 'Updated product', 'product.delete': 'Deleted product',
  'category.create': 'Added category', 'category.update': 'Updated category', 'category.delete': 'Deleted category',
  'gallery.create': 'Added gallery image', 'gallery.update': 'Updated gallery image', 'gallery.delete': 'Removed gallery image',
  'content.update': 'Updated content', 'settings.update': 'Updated settings', 'hours.update': 'Updated opening hours',
  'media.upload': 'Uploaded image', 'user.create': 'Added user', 'user.update': 'Updated user',
};

export default function DashboardPage() {
  useDocumentMeta('Overview', null);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiGet('/admin/dashboard').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Spinner />;

  const s = data.stats;
  const tiles = [
    { label: 'Menu products', value: s.products, to: '/admin/products' },
    { label: 'Available now', value: s.availableProducts, to: '/admin/products' },
    { label: 'Unavailable', value: s.unavailableProducts, to: '/admin/products' },
    { label: 'Featured', value: s.featuredProducts, to: '/admin/products' },
    { label: 'Active categories', value: s.activeCategories, to: '/admin/categories' },
    { label: 'Gallery images', value: s.galleryImages, to: '/admin/gallery' },
    { label: 'Unread messages', value: s.unreadMessages, to: '/admin/messages' },
    { label: 'Public site', value: 'View menu', to: '/menu' },
  ];

  return (
    <>
      <PageHeader title="Overview" description="A snapshot of the menu, the site, and recent activity." />

      <div className="grid gap-px bg-cream sm:grid-cols-2 xl:grid-cols-4 mb-10">
        {tiles.map((t) => (
          <Link key={t.label} to={t.to} className="bg-white p-6 hover:bg-cream/30 transition-colors">
            <p className="text-xs uppercase tracking-eyebrow text-charcoal/60">{t.label}</p>
            <p className={`font-display mt-3 text-espresso ${typeof t.value === "number" ? "text-4xl" : "text-2xl"}`}>{t.value}</p>
          </Link>
        ))}
      </div>

      <h2 className="text-2xl mb-4">Recent activity</h2>
      {data.recentActivity.length === 0 ? (
        <EmptyState title="No activity yet" body="Changes you make in the dashboard will appear here." />
      ) : (
        <Card>
          <ul className="divide-y divide-cream">
            {data.recentActivity.map((a) => (
              <li key={a.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
                <span>
                  <span className="font-medium">{ACTION_LABEL[a.action] ?? a.action}</span>
                  {a.summary && <span className="text-charcoal/70"> · {a.summary}</span>}
                </span>
                <span className="text-charcoal/50 text-xs">
                  {a.by} · {new Date(a.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
