import { useCallback, useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Plus, Pencil, Trash2 } from 'lucide-react';
import { apiGet, apiPost, apiPut, apiDelete } from '../../services/api.js';
import { PageHeader, Card, Button, Field, Input, Textarea, Toggle, Modal, Alert, EmptyState, fieldError } from '../components/ui.jsx';
import ImageField from '../components/ImageField.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

function CategoryForm({ initial, onSaved, onCancel }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setFormError('');
    const payload = {
      name: form.name,
      slug: form.slug || undefined,
      description: form.description || null,
      displayOrder: Number(form.displayOrder) || 0,
      isActive: form.isActive,
      imageUrl: form.imageUrl,
      imagePublicId: form.imagePublicId,
    };
    try {
      const res = form.id ? await apiPut(`/categories/${form.id}`, payload) : await apiPost('/categories', payload);
      onSaved(res.item);
    } catch (err) {
      setErrors(err.details || {});
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      {formError && <Alert>{formError}</Alert>}
      <ImageField label="Category image" folder="categories" value={form.imageUrl} onChange={({ imageUrl, imagePublicId }) => setForm((f) => ({ ...f, imageUrl, imagePublicId }))} />
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Name" error={fieldError(errors, 'name')} htmlFor="c-name">
          <Input id="c-name" value={form.name} onChange={(e) => set('name')(e.target.value)} maxLength={120} />
        </Field>
        <Field label="URL slug" hint="Changing the slug changes its URL. Leave empty to generate." error={fieldError(errors, 'slug')} htmlFor="c-slug">
          <Input id="c-slug" value={form.slug} onChange={(e) => set('slug')(e.target.value)} maxLength={120} />
        </Field>
        <Field label="Display order" error={fieldError(errors, 'displayOrder')} htmlFor="c-order">
          <Input id="c-order" type="number" min="0" value={form.displayOrder} onChange={(e) => set('displayOrder')(e.target.value)} />
        </Field>
        <div className="flex items-end pb-2">
          <Toggle checked={form.isActive} onChange={set('isActive')} label="Active on the menu" />
        </div>
      </div>
      <Field label="Description" error={fieldError(errors, 'description')} htmlFor="c-desc">
        <Textarea id="c-desc" value={form.description} onChange={(e) => set('description')(e.target.value)} maxLength={500} rows={3} />
      </Field>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={busy || !form.name}>{busy ? 'Saving…' : form.id ? 'Save changes' : 'Create category'}</Button>
      </div>
    </form>
  );
}

export default function CategoriesPage() {
  useDocumentMeta('Categories', null);
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);
  const [banner, setBanner] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    apiGet('/admin/categories').then((d) => setItems(d.items)).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  const run = async (fn, success) => {
    setError('');
    try {
      await fn();
      if (success) setBanner(success);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  // Reorder by swapping displayOrder with the neighbour.
  const move = (index, delta) => {
    const a = items[index];
    const b = items[index + delta];
    if (!b) return;
    run(async () => {
      await apiPut(`/categories/${a.id}`, { displayOrder: b.displayOrder });
      await apiPut(`/categories/${b.id}`, { displayOrder: a.displayOrder });
    });
  };

  const remove = (c) => {
    if (!window.confirm(`Delete the category "${c.name}"?`)) return;
    run(() => apiDelete(`/categories/${c.id}`), `"${c.name}" was deleted.`);
  };

  return (
    <>
      <PageHeader
        title="Categories"
        description="Menu sections, in the order they appear on the public menu. Inactive categories are hidden from visitors."
        actions={<Button variant="gold" onClick={() => setEditing('new')}><Plus size={16} /> New category</Button>}
      />
      {banner && <div className="mb-4"><Alert tone="success">{banner}</Alert></div>}
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}

      {items === null && <p className="text-sm text-charcoal/60" role="status">Loading categories…</p>}
      {items?.length === 0 && <EmptyState title="No categories yet" body="Create your first menu section to start adding products." />}

      {items?.length > 0 && (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="text-left text-xs uppercase tracking-eyebrow text-charcoal/60 bg-cream/40">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Products</th>
                <th className="px-4 py-3 font-medium">Active</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream">
              {items.map((c, i) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <span className="w-8 tabular-nums">{c.displayOrder}</span>
                      <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="p-1 hover:text-gold disabled:opacity-30" aria-label={`Move ${c.name} up`}><ArrowUp size={14} /></button>
                      <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="p-1 hover:text-gold disabled:opacity-30" aria-label={`Move ${c.name} down`}><ArrowDown size={14} /></button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-charcoal/50">{c.slug}</p>
                  </td>
                  <td className="px-4 py-3">{c.productCount}</td>
                  <td className="px-4 py-3">
                    <Toggle checked={c.isActive} onChange={(v) => run(() => apiPut(`/categories/${c.id}`, { isActive: v }))} label={c.isActive ? 'Yes' : 'No'} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setEditing(c)} aria-label={`Edit ${c.name}`}><Pencil size={14} /> Edit</Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => remove(c)}
                        disabled={c.productCount > 0}
                        title={c.productCount > 0 ? 'Move or delete its products first' : 'Delete category'}
                        aria-label={`Delete ${c.name}`}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {editing && (
        <Modal
          title={editing === 'new' ? 'New category' : `Edit: ${editing.name}`}
          onClose={() => setEditing(null)}
        >
          <CategoryForm
            initial={editing === 'new'
              ? { name: '', slug: '', description: '', displayOrder: items?.length ?? 0, isActive: true, imageUrl: null, imagePublicId: null }
              : { id: editing.id, name: editing.name, slug: editing.slug, description: editing.description ?? '', displayOrder: editing.displayOrder, isActive: editing.isActive, imageUrl: editing.imageUrl, imagePublicId: editing.imagePublicId }}
            onCancel={() => setEditing(null)}
            onSaved={() => { setEditing(null); setBanner('Category saved.'); load(); }}
          />
        </Modal>
      )}
    </>
  );
}
