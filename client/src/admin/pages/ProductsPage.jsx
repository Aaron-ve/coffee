import { useCallback, useEffect, useState } from 'react';
import { Plus, Star, Pencil, Trash2, Copy } from 'lucide-react';
import { apiGet, apiPost, apiPut, apiDelete } from '../../services/api.js';
import { PageHeader, Card, Button, Field, Input, Textarea, Select, Toggle, Modal, Alert, Pagination, EmptyState, fieldError } from '../components/ui.jsx';
import ImageField from '../components/ImageField.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const EMPTY = {
  name: '', slug: '', description: '', priceEtb: '', dietaryInfo: '', categoryId: '',
  displayOrder: 0, isAvailable: true, isFeatured: false, imageUrl: null, imagePublicId: null,
};

const fmtPrice = (p) => (p == null ? '—' : `${new Intl.NumberFormat('en-ET').format(p)} ETB`);

function ProductForm({ initial, categories, onSaved, onCancel }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const text = (k) => (e) => set(k)(e.target.value);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setFormError('');
    setErrors({});
    const payload = {
      name: form.name,
      slug: form.slug || undefined,
      description: form.description || null,
      priceEtb: form.priceEtb === '' ? null : Number(form.priceEtb),
      dietaryInfo: form.dietaryInfo || null,
      categoryId: form.categoryId,
      displayOrder: Number(form.displayOrder) || 0,
      isAvailable: form.isAvailable,
      isFeatured: form.isFeatured,
      imageUrl: form.imageUrl,
      imagePublicId: form.imagePublicId,
    };
    try {
      const res = form.id
        ? await apiPut(`/products/${form.id}`, payload)
        : await apiPost('/products', payload);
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
      <ImageField label="Product photo" folder="products" value={form.imageUrl} onChange={({ imageUrl, imagePublicId }) => setForm((f) => ({ ...f, imageUrl, imagePublicId }))} />
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Name" error={fieldError(errors, 'name')} htmlFor="p-name">
          <Input id="p-name" value={form.name} onChange={text('name')} maxLength={160} />
        </Field>
        <Field label="Category" error={fieldError(errors, 'categoryId')} htmlFor="p-cat">
          <Select id="p-cat" value={form.categoryId} onChange={text('categoryId')}>
            <option value="">Choose a category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </Field>
        <Field label="Price (ETB)" hint="Leave empty until the price is confirmed." error={fieldError(errors, 'priceEtb')} htmlFor="p-price">
          <Input id="p-price" type="number" min="0" step="1" inputMode="numeric" value={form.priceEtb} onChange={text('priceEtb')} />
        </Field>
        <Field label="Display order" hint="Lower numbers appear first." error={fieldError(errors, 'displayOrder')} htmlFor="p-order">
          <Input id="p-order" type="number" min="0" step="1" value={form.displayOrder} onChange={text('displayOrder')} />
        </Field>
        <Field label="Dietary information" hint="For example: vegan, gluten-free" error={fieldError(errors, 'dietaryInfo')} htmlFor="p-diet">
          <Input id="p-diet" value={form.dietaryInfo} onChange={text('dietaryInfo')} maxLength={200} />
        </Field>
        <Field label="URL slug" hint="Leave empty to generate from the name." error={fieldError(errors, 'slug')} htmlFor="p-slug">
          <Input id="p-slug" value={form.slug} onChange={text('slug')} maxLength={120} />
        </Field>
      </div>
      <Field label="Description" error={fieldError(errors, 'description')} htmlFor="p-desc">
        <Textarea id="p-desc" value={form.description} onChange={text('description')} maxLength={2000} />
      </Field>
      <div className="flex flex-wrap gap-8">
        <Toggle checked={form.isAvailable} onChange={set('isAvailable')} label="Available" />
        <Toggle checked={form.isFeatured} onChange={set('isFeatured')} label="Featured" />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={busy || !form.name || !form.categoryId}>{busy ? 'Saving…' : form.id ? 'Save changes' : 'Add menu item'}</Button>
      </div>
    </form>
  );
}

export default function ProductsPage() {
  useDocumentMeta('Menu Management', null);
  const [state, setState] = useState({ status: 'loading', items: [], pagination: null });
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const [selected, setSelected] = useState([]);
  const [banner, setBanner] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: '20' });
    if (q) params.set('q', q);
    if (categoryId) params.set('categoryId', categoryId);
    setState((s) => ({ ...s, status: 'loading' }));
    apiGet(`/admin/products?${params}`)
      .then((d) => { setState({ status: 'ready', items: d.items, pagination: d.pagination }); setSelected([]); })
      .catch((e) => { setError(e.message); setState((s) => ({ ...s, status: 'error' })); });
  }, [page, q, categoryId]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    apiGet('/admin/categories').then((d) => setCategories(d.items)).catch(() => {});
  }, []);

  const toggle = async (item, field) => {
    try {
      await apiPut(`/products/${item.id}`, { [field]: !item[field] });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    try {
      await apiDelete(`/products/${item.id}`);
      setBanner(`"${item.name}" was deleted.`);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const duplicate = (item) => {
    setEditing({
      name: `${item.name} (Copy)`,
      slug: '',
      description: item.description ?? '',
      priceEtb: item.priceEtb ?? '',
      dietaryInfo: item.dietaryInfo ?? '',
      categoryId: item.categoryId,
      displayOrder: item.displayOrder + 1,
      isAvailable: item.isAvailable,
      isFeatured: false,
      imageUrl: item.imageUrl,
      imagePublicId: null,
    });
  };

  const bulkAvailability = async (isAvailable) => {
    if (selected.length === 0) return;
    try {
      const res = await apiPost('/admin/products/bulk-availability', { ids: selected, isAvailable });
      setBanner(`Marked ${res.updated} item(s) as ${isAvailable ? 'available' : 'unavailable'}.`);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const allSelected = state.items.length > 0 && selected.length === state.items.length;

  const toggleSelectAll = () => {
    setSelected(allSelected ? [] : state.items.map((i) => i.id));
  };

  const toFormState = (item) => (item === 'new' ? { ...EMPTY } : {
    id: item.id, name: item.name, slug: item.slug ?? '', description: item.description ?? '',
    priceEtb: item.priceEtb ?? '', dietaryInfo: item.dietaryInfo ?? '', categoryId: item.categoryId,
    displayOrder: item.displayOrder, isAvailable: item.isAvailable, isFeatured: item.isFeatured,
    imageUrl: item.imageUrl, imagePublicId: item.imagePublicId,
  });

  return (
    <>
      <PageHeader
        title="Menu Management"
        description="Manage every food and drink item on the public Buna Coffee digital menu. Add items, update prices and photos, organize categories, and control availability."
        actions={<Button variant="gold" onClick={() => setEditing('new')} disabled={categories.length === 0}><Plus size={16} /> Add menu item</Button>}
      />

      {categories.length === 0 && <Alert tone="info">Create a menu category before adding food or drink items. Use Categories in the sidebar to get started.</Alert>}
      {banner && <div className="mb-4"><Alert tone="success">{banner}</Alert></div>}
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}

      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <label className="flex-1">
          <span className="sr-only">Search menu items</span>
          <Input type="search" placeholder="Search menu items by name or slug" value={q} onChange={(e) => { setPage(1); setQ(e.target.value); }} />
        </label>
        <label className="md:w-64">
          <span className="sr-only">Filter by category</span>
          <Select value={categoryId} onChange={(e) => { setPage(1); setCategoryId(e.target.value); }}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </label>
      </div>

      {state.status === 'loading' && <p className="text-sm text-charcoal/60" role="status">Loading products…</p>}
      {state.status === 'ready' && state.items.length === 0 && (
        <EmptyState title="No menu items found" body="Try another search or add a new food or drink item." />
      )}

      {selected.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-gold/40 bg-cream/50 px-4 py-3 text-sm">
          <span><strong>{selected.length}</strong> selected</span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => bulkAvailability(true)}>Mark available</Button>
            <Button variant="ghost" size="sm" onClick={() => bulkAvailability(false)}>Mark unavailable</Button>
            <Button variant="text" size="sm" onClick={() => setSelected([])}>Clear</Button>
          </div>
        </div>
      )}

      {state.items.length > 0 && (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead className="text-left text-xs uppercase tracking-eyebrow text-charcoal/60 bg-cream/40">
              <tr>
                <th className="w-10 px-4 py-3"><input type="checkbox" checked={allSelected} onChange={toggleSelectAll} aria-label="Select all items on page" /></th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Available</th>
                <th className="px-4 py-3 font-medium">Featured</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream">
              {state.items.map((item) => (
                <tr key={item.id} className="align-middle">
                  <td className="px-4 py-3"><input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggleSelect(item.id)} aria-label={`Select ${item.name}`} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 bg-cream/60 shrink-0 overflow-hidden">
                        {item.imageUrl && <img src={item.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />}
                      </div>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-charcoal/50">
                          {item.slug}{item.isSample && <span className="ml-2 text-gold uppercase tracking-eyebrow">Sample</span>}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-charcoal/80">{item.category}</td>
                  <td className="px-4 py-3">{fmtPrice(item.priceEtb)}</td>
                  <td className="px-4 py-3"><Toggle checked={item.isAvailable} onChange={() => toggle(item, 'isAvailable')} label={item.isAvailable ? 'Yes' : 'No'} /></td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => toggle(item, 'isFeatured')} className={`inline-flex items-center gap-1.5 text-xs ${item.isFeatured ? 'text-gold' : 'text-charcoal/50'} hover:text-espresso`} aria-pressed={item.isFeatured}>
                      <Star size={14} fill={item.isFeatured ? 'currentColor' : 'none'} aria-hidden="true" />
                      {item.isFeatured ? 'Featured' : 'Feature'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setEditing(item)} aria-label={`Edit ${item.name}`}><Pencil size={14} /> Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => duplicate(item)} aria-label={`Duplicate ${item.name}`} title="Duplicate"><Copy size={14} /></Button>
                      <Button variant="danger" size="sm" onClick={() => remove(item)} aria-label={`Delete ${item.name}`}><Trash2 size={14} /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {state.pagination && <Pagination page={state.pagination.page} totalPages={state.pagination.totalPages} onChange={setPage} />}

      {editing && (
        <Modal title={editing === 'new' || !editing.id ? 'Add menu item' : `Edit: ${editing.name}`} onClose={() => setEditing(null)}>
          <ProductForm
            initial={toFormState(editing)}
            categories={categories}
            onCancel={() => setEditing(null)}
            onSaved={(saved) => {
              setEditing(null);
              setBanner(`"${saved.name}" was saved.`);
              load();
            }}
          />
        </Modal>
      )}
    </>
  );
}
