import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { apiGet, apiPut } from '../../services/api.js';
import ImageField from '../components/ImageField.jsx';
import { PageHeader, Card, Button, Field, Input, Textarea, Select, Alert, Spinner } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const BRAND_KEYS = ['site.name', 'site.logoUrl', 'site.faviconUrl', 'site.announcement', 'site.footerTagline'];
const SEO_KEYS = ['seo.title', 'seo.description', 'seo.canonicalUrl', 'seo.ogImageUrl', 'seo.robots'];

export default function SeoPage() {
  useDocumentMeta('SEO & Branding', null);
  const [values, setValues] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [status, setStatus] = useState({ tone: null, text: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiGet('/settings')
      .then((res) => setValues(res.values || {}))
      .catch((e) => setLoadError(e.message));
  }, []);

  const set = (k) => (v) => setValues((prev) => ({ ...prev, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatus({ tone: null, text: '' });
    try {
      const payload = Object.fromEntries([...BRAND_KEYS, ...SEO_KEYS].map((k) => [k, values[k] ?? '']));
      const res = await apiPut('/settings', { values: payload });
      setValues(res.values);
      setStatus({ tone: 'success', text: 'SEO and branding settings saved. Changes appear live on the public site.' });
    } catch (err) {
      setStatus({ tone: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const sitemapUrl = `${import.meta.env.VITE_API_URL || '/api'}/sitemap.xml`;

  return (
    <>
      <PageHeader
        title="SEO & Branding"
        description="Control brand identity, announcement banner, search engine metadata, Open Graph sharing image, and sitemap settings."
        actions={(
          <a
            href={sitemapUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 border border-charcoal/20 px-4 py-2 text-xs font-medium hover:border-gold transition-colors"
          >
            <ExternalLink size={14} /> View sitemap.xml
          </a>
        )}
      />

      {loadError && <Alert>{loadError}</Alert>}
      {!values && !loadError && <Spinner label="Loading settings" />}

      {values && (
        <form onSubmit={save} className="flex flex-col gap-8" noValidate>
          <Card className="p-6 flex flex-col gap-6">
            <h2 className="text-2xl">Brand &amp; site bar</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Brand name" hint="Shown in the header, footer, and page titles." htmlFor="site-name">
                <Input id="site-name" placeholder="BUNA COFFEE" value={values['site.name'] ?? ''} onChange={(e) => set('site.name')(e.target.value)} maxLength={120} />
              </Field>
              <Field label="Announcement banner" hint="Optional short message pinned above the header. Leave blank to hide." htmlFor="site-announcement">
                <Input id="site-announcement" placeholder="Open daily · Traditional coffee ceremony every afternoon" value={values['site.announcement'] ?? ''} onChange={(e) => set('site.announcement')(e.target.value)} maxLength={200} />
              </Field>
            </div>
            <Field label="Footer tagline" htmlFor="site-footer">
              <Input id="site-footer" placeholder="Rooted in Ethiopia. Crafted for the world." value={values['site.footerTagline'] ?? ''} onChange={(e) => set('site.footerTagline')(e.target.value)} maxLength={200} />
            </Field>
            <div className="grid gap-6 md:grid-cols-2 pt-2">
              <div className="flex flex-col gap-3">
                <ImageField
                  label="Logo image (optional)"
                  folder="content"
                  value={values['site.logoUrl'] || null}
                  onChange={({ imageUrl }) => set('site.logoUrl')(imageUrl ?? '')}
                />
                <Field label="Or logo URL" htmlFor="site-logo-url">
                  <Input id="site-logo-url" type="url" placeholder="https://…" value={values['site.logoUrl'] ?? ''} onChange={(e) => set('site.logoUrl')(e.target.value)} />
                </Field>
              </div>
              <div className="flex flex-col gap-3">
                <ImageField
                  label="Favicon image (optional)"
                  folder="content"
                  value={values['site.faviconUrl'] || null}
                  onChange={({ imageUrl }) => set('site.faviconUrl')(imageUrl ?? '')}
                />
                <Field label="Or favicon URL" htmlFor="site-fav-url">
                  <Input id="site-fav-url" type="url" placeholder="https://…" value={values['site.faviconUrl'] ?? ''} onChange={(e) => set('site.faviconUrl')(e.target.value)} />
                </Field>
              </div>
            </div>
          </Card>

          <Card className="p-6 flex flex-col gap-6">
            <h2 className="text-2xl">Search engine &amp; social sharing (SEO)</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Default page title" htmlFor="seo-title">
                <Input id="seo-title" placeholder="BUNA COFFEE — Ethiopian Coffee House" value={values['seo.title'] ?? ''} onChange={(e) => set('seo.title')(e.target.value)} maxLength={160} />
              </Field>
              <Field label="Canonical URL" hint="Used in <link rel='canonical'> and the dynamic sitemap.xml." htmlFor="seo-canonical">
                <Input id="seo-canonical" type="url" placeholder="https://your-domain.com" value={values['seo.canonicalUrl'] ?? ''} onChange={(e) => set('seo.canonicalUrl')(e.target.value)} />
              </Field>
            </div>
            <Field label="Default meta description" htmlFor="seo-desc">
              <Textarea id="seo-desc" rows={3} placeholder="An elevated Ethiopian coffee experience, rooted in heritage and crafted for the world." value={values['seo.description'] ?? ''} onChange={(e) => set('seo.description')(e.target.value)} maxLength={320} />
            </Field>
            <div className="grid gap-6 md:grid-cols-2 items-start">
              <div className="flex flex-col gap-3">
                <ImageField
                  label="Open Graph (social share) image"
                  folder="content"
                  value={values['seo.ogImageUrl'] || null}
                  onChange={({ imageUrl }) => set('seo.ogImageUrl')(imageUrl ?? '')}
                />
                <Field label="Or OG image URL" htmlFor="seo-og">
                  <Input id="seo-og" type="url" placeholder="https://…" value={values['seo.ogImageUrl'] ?? ''} onChange={(e) => set('seo.ogImageUrl')(e.target.value)} />
                </Field>
              </div>
              <Field label="Robots indexing directive" htmlFor="seo-robots">
                <Select id="seo-robots" value={values['seo.robots'] || 'index, follow'} onChange={(e) => set('seo.robots')(e.target.value)}>
                  <option value="index, follow">index, follow (Recommended for live sites)</option>
                  <option value="noindex, nofollow">noindex, nofollow (Hide from search engines)</option>
                  <option value="index, nofollow">index, nofollow</option>
                </Select>
              </Field>
            </div>
          </Card>

          {status.text && <Alert tone={status.tone === 'success' ? 'success' : 'error'}>{status.text}</Alert>}
          <div className="flex justify-end">
            <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save SEO & branding'}</Button>
          </div>
        </form>
      )}
    </>
  );
}
