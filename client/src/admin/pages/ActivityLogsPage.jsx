import { useCallback, useEffect, useState } from 'react';
import { apiGet } from '../../services/api.js';
import { PageHeader, Card, Input, Select, Alert, EmptyState, Pagination, Spinner } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const ACTION_LABEL = {
  'auth.login': 'Signed in',
  'auth.password_change': 'Changed password',
  'product.create': 'Added product',
  'product.update': 'Updated product',
  'product.delete': 'Deleted product',
  'product.bulk_update': 'Bulk updated products',
  'category.create': 'Added category',
  'category.update': 'Updated category',
  'category.delete': 'Deleted category',
  'gallery.create': 'Added gallery image',
  'gallery.update': 'Updated gallery image',
  'gallery.delete': 'Removed gallery image',
  'content.update': 'Updated content',
  'settings.update': 'Updated settings',
  'hours.update': 'Updated opening hours',
  'media.upload': 'Uploaded media',
  'user.create': 'Added user',
  'user.update': 'Updated user',
};

const ACTION_GROUPS = [
  { value: '', label: 'All actions' },
  { value: 'product.', label: 'Products / Menu' },
  { value: 'category.', label: 'Categories' },
  { value: 'gallery.', label: 'Gallery' },
  { value: 'content.', label: 'Website content' },
  { value: 'settings.', label: 'Settings' },
  { value: 'hours.', label: 'Opening hours' },
  { value: 'media.', label: 'Media uploads' },
  { value: 'auth.', label: 'Sign-ins & password' },
  { value: 'user.', label: 'Users' },
];

export default function ActivityLogsPage() {
  useDocumentMeta('Activity Logs', null);
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: '25' });
    if (action) params.set('action', action);
    if (q.trim()) params.set('q', q.trim());
    apiGet(`/admin/activity?${params}`)
      .then((res) => { setData(res); setError(''); })
      .catch((e) => setError(e.message));
  }, [page, action, q]);

  useEffect(() => { load(); }, [load]);

  return (
    <>
      <PageHeader
        title="Activity Logs"
        description="Full audit trail of administrator changes across the site, menu, media, and accounts."
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          type="search"
          placeholder="Search summary, entity, or action…"
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
          className="sm:max-w-xs"
          aria-label="Search activity logs"
        />
        <Select
          value={action}
          onChange={(e) => { setAction(e.target.value); setPage(1); }}
          className="sm:max-w-[220px]"
          aria-label="Filter by action type"
        >
          {ACTION_GROUPS.map((g) => (
            <option key={g.value || 'all'} value={g.value}>{g.label}</option>
          ))}
        </Select>
      </div>

      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      {!data && !error && <Spinner label="Loading activity logs" />}

      {data?.items.length === 0 && (
        <EmptyState title="No matching activity" body="Try clearing your search or action filter." />
      )}

      {data && data.items.length > 0 && (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-cream/40 text-left text-xs uppercase tracking-eyebrow text-charcoal/60">
              <tr>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Details</th>
                <th className="px-4 py-3 font-medium">Administrator</th>
                <th className="px-4 py-3 font-medium">Date &amp; time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream">
              {data.items.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-medium whitespace-nowrap">
                    {ACTION_LABEL[a.action] ?? a.action}
                  </td>
                  <td className="px-4 py-3 text-charcoal/75">
                    {a.summary || a.entityType}
                  </td>
                  <td className="px-4 py-3 text-charcoal/75 whitespace-nowrap">
                    {a.by}
                    {a.byEmail && <span className="block text-xs text-charcoal/50">{a.byEmail}</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-charcoal/60 whitespace-nowrap">
                    {new Date(a.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {data && (
        <Pagination
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          onChange={setPage}
        />
      )}
    </>
  );
}
