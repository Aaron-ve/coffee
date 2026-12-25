import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../../services/api.js';
import { PageHeader, Card, Spinner, Alert, EmptyState } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const ACTION_LABEL = {
  'auth.login': 'Signed in', 'auth.password_change': 'Changed password',
  'product.create': 'Added product', 'product.update': 'Updated product', 'product.delete': 'Deleted product', 'product.bulk_update': 'Bulk updated products',
  'category.create': 'Added category', 'category.update': 'Updated category', 'category.delete': 'Deleted category',
  'gallery.create': 'Added gallery image', 'gallery.update': 'Updated gallery image', 'gallery.delete': 'Removed gallery image',
  'content.update': 'Updated content', 'settings.update': 'Updated settings', 'hours.update': 'Updated opening hours',
  'media.upload': 'Uploaded media', 'user.create': 'Added user', 'user.update': 'Updated user',
};

const fmtUptime = (secs) => {
  if (secs < 60) return `${secs}s`;
  const m = Math.floor(secs / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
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
  const h = data.health;
  const tiles = [
    { label: 'Menu products', value: s.products, to: '/admin/products' },
    { label: 'Available now', value: s.availableProducts, to: '/admin/products' },
    { label: 'Unavailable', value: s.unavailableProducts, to: '/admin/products' },
    { label: 'Featured', value: s.featuredProducts, to: '/admin/products' },
    { label: 'Active categories', value: `${s.activeCategories}${s.totalCategories != null ? ` / ${s.totalCategories}` : ''}`, to: '/admin/categories' },
    { label: 'Gallery media', value: s.galleryImages, to: '/admin/gallery' },
    { label: 'Published sections', value: s.publishedSections ?? '—', to: '/admin/content' },
    { label: 'Unread messages', value: `${s.unreadMessages}${s.totalMessages != null ? ` / ${s.totalMessages}` : ''}`, to: '/admin/messages' },
  ];

  return (
    <>
      <PageHeader title="Overview" description="A live snapshot of the menu, the site, system health, and recent activity." />

      <div className="grid gap-px bg-cream sm:grid-cols-2 xl:grid-cols-4 mb-10">
        {tiles.map((t) => (
          <Link key={t.label} to={t.to} className="bg-white p-6 hover:bg-cream/30 transition-colors">
            <p className="text-xs uppercase tracking-eyebrow text-charcoal/60">{t.label}</p>
            <p className="font-display mt-3 text-espresso text-3xl">{t.value}</p>
          </Link>
        ))}
      </div>

      {h && (
        <div className="mb-10">
          <h2 className="text-2xl mb-4">System health</h2>
          <Card className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            <div>
              <p className="text-xs uppercase tracking-eyebrow text-charcoal/55">Database</p>
              <p className="mt-1 font-medium text-emerald-700">Connected ({h.dbLatencyMs} ms)</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-eyebrow text-charcoal/55">Media storage (Cloudinary)</p>
              <p className={`mt-1 font-medium ${h.mediaStorage === 'configured' ? 'text-emerald-700' : 'text-amber-700'}`}>
                {h.mediaStorage === 'configured' ? 'Ready for uploads' : 'Keys needed in Render'}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-eyebrow text-charcoal/55">Environment</p>
              <p className="mt-1 font-medium capitalize">{h.environment}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-eyebrow text-charcoal/55">Server uptime</p>
              <p className="mt-1 font-medium">{fmtUptime(h.uptimeSeconds)}</p>
            </div>
          </Card>
        </div>
      )}

      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-2xl">Recent activity</h2>
        <Link to="/admin/activity" className="text-xs uppercase tracking-eyebrow text-espresso underline underline-offset-4 hover:text-gold">
          View all logs
        </Link>
      </div>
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
