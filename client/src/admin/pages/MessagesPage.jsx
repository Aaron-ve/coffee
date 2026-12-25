import { useCallback, useEffect, useState } from 'react';
import { apiGet, apiPatch } from '../../services/api.js';
import { PageHeader, Card, Button, Input, Select, Alert, EmptyState, Pagination } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

export default function MessagesPage() {
  useDocumentMeta('Messages', null);
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const params = new URLSearchParams({ page: String(page), filter });
    if (q.trim()) params.set('q', q.trim());
    apiGet(`/admin/messages?${params}`).then(setData).catch((e) => setError(e.message));
  }, [page, q, filter]);
  useEffect(() => { load(); }, [load]);

  const setRead = async (m, isRead) => {
    try {
      await apiPatch(`/admin/messages/${m.id}`, { isRead });
      load();
    } catch (e) { setError(e.message); }
  };

  return (
    <>
      <PageHeader title="Messages" description={data ? `${data.unread} unread` : 'Messages from the contact form.'} />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          type="search"
          placeholder="Search name, email, or message…"
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
          className="sm:max-w-xs"
          aria-label="Search customer messages"
        />
        <Select
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setPage(1); }}
          className="sm:max-w-[180px]"
          aria-label="Filter messages"
        >
          <option value="all">All messages</option>
          <option value="unread">Unread only</option>
          <option value="read">Read only</option>
        </Select>
      </div>
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      {!data && !error && <p className="text-sm text-charcoal/60" role="status">Loading messages…</p>}
      {data?.items.length === 0 && <EmptyState title="No messages yet" body="Messages sent through the contact form will appear here." />}

      <div className="flex flex-col gap-4">
        {data?.items.map((m) => (
          <Card key={m.id} className={`p-6 ${m.isRead ? '' : 'border-l-4 border-l-gold'}`}>
            <div className="flex flex-col md:flex-row md:justify-between gap-2 mb-3">
              <div>
                <p className="font-medium">{m.name} {!m.isRead && <span className="ml-2 text-xs uppercase tracking-eyebrow text-gold">New</span>}</p>
                <a href={`mailto:${m.email}`} className="text-sm text-espresso underline underline-offset-4">{m.email}</a>
              </div>
              <p className="text-xs text-charcoal/50">{new Date(m.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</p>
            </div>
            <p className="text-sm leading-relaxed whitespace-pre-line text-charcoal/85">{m.message}</p>
            <div className="mt-4">
              <Button variant="ghost" size="sm" onClick={() => setRead(m, !m.isRead)}>{m.isRead ? 'Mark as unread' : 'Mark as read'}</Button>
            </div>
          </Card>
        ))}
      </div>

      {data && <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />}
    </>
  );
}
