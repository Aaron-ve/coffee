import { useCallback, useEffect, useState } from 'react';
import { Copy, Check, Film, Image as ImageIcon, ExternalLink } from 'lucide-react';
import { apiGet } from '../../services/api.js';
import { PageHeader, Card, Input, Select, Alert, EmptyState, Spinner, Button } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

export default function MediaLibraryPage() {
  useDocumentMeta('Media Library', null);
  const [data, setData] = useState(null);
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [copiedId, setCopiedId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const params = new URLSearchParams({ type });
    if (q.trim()) params.set('q', q.trim());
    apiGet(`/admin/media?${params}`)
      .then((res) => { setData(res); setError(''); })
      .catch((e) => setError(e.message));
  }, [q, type]);

  useEffect(() => { load(); }, [load]);

  const copyUrl = async (asset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError('Could not copy automatically.');
    }
  };

  return (
    <>
      <PageHeader
        title="Media Library"
        description="Browse, search, and reuse every image and video currently powering the Buna Coffee website and menu."
      />

      {data?.summary && (
        <div className="grid gap-px bg-cream sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <div className="bg-white p-5">
            <p className="text-xs uppercase tracking-eyebrow text-charcoal/60">Total assets</p>
            <p className="font-display text-3xl text-espresso mt-2">{data.summary.total}</p>
          </div>
          <div className="bg-white p-5">
            <p className="text-xs uppercase tracking-eyebrow text-charcoal/60">Images</p>
            <p className="font-display text-3xl text-espresso mt-2">{data.summary.images}</p>
          </div>
          <div className="bg-white p-5">
            <p className="text-xs uppercase tracking-eyebrow text-charcoal/60">Videos</p>
            <p className="font-display text-3xl text-espresso mt-2">{data.summary.videos}</p>
          </div>
          <div className="bg-white p-5">
            <p className="text-xs uppercase tracking-eyebrow text-charcoal/60">Cloudinary hosting</p>
            <p className={`text-sm font-medium mt-3 ${data.summary.cloudinaryConfigured ? 'text-emerald-700' : 'text-amber-700'}`}>
              {data.summary.cloudinaryConfigured ? 'Connected' : 'API secret needed'}
            </p>
          </div>
        </div>
      )}

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          type="search"
          placeholder="Search asset name, source, or URL…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="sm:max-w-xs"
          aria-label="Search media library"
        />
        <Select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="sm:max-w-[180px]"
          aria-label="Filter media type"
        >
          <option value="all">All media</option>
          <option value="image">Images only</option>
          <option value="video">Videos only</option>
        </Select>
      </div>

      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      {!data && !error && <Spinner label="Loading media library" />}

      {data?.items.length === 0 && (
        <EmptyState
          title="No media assets yet"
          body="Upload photos in Menu Management, Categories, Gallery, or Content & Settings to see them indexed here."
        />
      )}

      {data && data.items.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((a) => (
            <Card key={a.id} className="overflow-hidden flex flex-col">
              <div className="relative aspect-[16/10] bg-espresso/90 flex items-center justify-center overflow-hidden">
                {a.type === 'video' ? (
                  <video src={a.url} muted playsInline className="h-full w-full object-cover" />
                ) : (
                  <img src={a.url} alt={a.label} loading="lazy" className="h-full w-full object-cover" />
                )}
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 bg-espresso/85 px-2.5 py-1 text-[10px] uppercase tracking-eyebrow text-cream">
                  {a.type === 'video' ? <Film size={12} /> : <ImageIcon size={12} />}
                  {a.source}
                </span>
              </div>
              <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                <div>
                  <p className="font-medium text-sm truncate" title={a.label}>{a.label}</p>
                  <p className="text-xs text-charcoal/50 truncate mt-0.5" title={a.url}>{a.url}</p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-cream">
                  <Button variant="ghost" size="sm" onClick={() => copyUrl(a)}>
                    {copiedId === a.id ? <Check size={13} /> : <Copy size={13} />}
                    {copiedId === a.id ? 'Copied' : 'Copy URL'}
                  </Button>
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-charcoal/65 hover:text-espresso ml-auto"
                  >
                    Open <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
