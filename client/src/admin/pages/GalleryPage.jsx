import { useCallback, useEffect, useState } from 'react';
import { Trash2, Eye, EyeOff } from 'lucide-react';
import { apiGet, apiPost, apiPut, apiDelete } from '../../services/api.js';
import { PageHeader, Card, Button, Field, Input, Toggle, Alert, EmptyState, fieldError } from '../components/ui.jsx';
import ImageField from '../components/ImageField.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const NEW = { imageUrl: null, imagePublicId: null, altText: '', title: '', collection: '', isPublished: true };

export default function GalleryPage() {
  useDocumentMeta('Gallery', null);
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(NEW);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [banner, setBanner] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    apiGet('/admin/gallery').then((d) => setItems(d.items)).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  const add = async (e) => {
    e.preventDefault();
    setErrors({});
    setFormError('');
    try {
      await apiPost('/gallery', {
        imageUrl: form.imageUrl,
        imagePublicId: form.imagePublicId,
        altText: form.altText,
        title: form.title || null,
        collection: form.collection || null,
        isPublished: form.isPublished,
      });
      setForm(NEW);
      setBanner('Image added to the gallery.');
      load();
    } catch (err) {
      setErrors(err.details || {});
      setFormError(err.message);
    }
  };

  const togglePublished = async (g) => {
    try {
      await apiPut(`/gallery/${g.id}`, { isPublished: !g.isPublished });
      load();
    } catch (e) { setError(e.message); }
  };

  const remove = async (g) => {
    if (!window.confirm('Remove this image from the gallery?')) return;
    try {
      await apiDelete(`/gallery/${g.id}`);
      setBanner('Image removed.');
      load();
    } catch (e) { setError(e.message); }
  };

  return (
    <>
      <PageHeader title="Gallery" description="Photographs of coffee, the café, food, the ceremony, and guests. Every image needs a description for screen readers." />
      {banner && <div className="mb-4"><Alert tone="success">{banner}</Alert></div>}
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}

      <Card className="p-6 mb-10">
        <h2 className="text-2xl mb-6">Add an image</h2>
        <form onSubmit={add} className="grid gap-6 lg:grid-cols-2" noValidate>
          {formError && <div className="lg:col-span-2"><Alert>{formError}</Alert></div>}
          <div>
            <ImageField label="Photograph" folder="gallery" value={form.imageUrl} onChange={({ imageUrl, imagePublicId }) => setForm((f) => ({ ...f, imageUrl, imagePublicId }))} />
            {errors.imageUrl && <p className="text-xs text-red-900 mt-2">{errors.imageUrl[0]}</p>}
          </div>
          <div className="flex flex-col gap-5">
            <Field label="Description (alt text)" hint="Describe what is in the photo." error={fieldError(errors, 'altText')} htmlFor="g-alt">
              <Input id="g-alt" value={form.altText} onChange={(e) => setForm({ ...form, altText: e.target.value })} maxLength={250} />
            </Field>
            <Field label="Caption" hint="Optional. Shown under the photo." error={fieldError(errors, 'title')} htmlFor="g-title">
              <Input id="g-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={160} />
            </Field>
            <Field label="Collection" hint="For example: Ceremony, Café, Food" error={fieldError(errors, 'collection')} htmlFor="g-coll">
              <Input id="g-coll" value={form.collection} onChange={(e) => setForm({ ...form, collection: e.target.value })} maxLength={80} />
            </Field>
            <div className="flex items-center justify-between">
              <Toggle checked={form.isPublished} onChange={(v) => setForm({ ...form, isPublished: v })} label="Published" />
              <Button type="submit" disabled={!form.imageUrl || form.altText.trim().length < 3}>Add to gallery</Button>
            </div>
          </div>
        </form>
      </Card>

      {items === null && <p className="text-sm text-charcoal/60" role="status">Loading gallery…</p>}
      {items?.length === 0 && <EmptyState title="The gallery is empty" body="Upload your first photograph above." />}

      {items?.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((g) => (
            <Card key={g.id} className="overflow-hidden">
              <div className="aspect-[4/3] bg-cream/60">
                <img src={g.src} alt={g.alt} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div className="p-4 flex flex-col gap-3">
                <div>
                  <p className="text-sm font-medium">{g.caption}</p>
                  <p className="text-xs text-charcoal/60 mt-1">{g.collection || 'No collection'}{!g.isPublished && ' · Hidden'}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => togglePublished(g)}>
                    {g.isPublished ? <><EyeOff size={14} /> Hide</> : <><Eye size={14} /> Publish</>}
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => remove(g)} aria-label={`Remove ${g.caption}`}><Trash2 size={14} /></Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
