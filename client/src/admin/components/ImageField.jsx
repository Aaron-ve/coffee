import { useState } from 'react';
import { apiPost } from '../../services/api.js';
import { Button, Alert } from './ui.jsx';

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('The file could not be read.'));
    reader.readAsDataURL(file);
  });

// Client-side checks first (fast feedback), then the server re-validates everything.
export default function ImageField({ value, onChange, folder, label = 'Image' }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    if (!TYPES.includes(file.type)) return setError('Upload a JPG, PNG, WebP or GIF image.');
    if (file.size > MAX_BYTES) return setError('Image must be 5 MB or smaller.');

    setBusy(true);
    try {
      const dataUrl = await readAsDataUrl(file);
      const res = await apiPost('/admin/uploads', { dataUrl, folder });
      onChange({ imageUrl: res.url, imagePublicId: res.publicId });
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <span className="text-xs uppercase tracking-eyebrow text-charcoal/70">{label}</span>
      <div className="flex gap-4 items-start">
        <div className="h-28 w-28 shrink-0 bg-cream/60 border border-charcoal/10 overflow-hidden flex items-center justify-center">
          {value ? (
            <img src={value} alt="Current upload preview" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs text-charcoal/50 px-2 text-center">No image</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label className="inline-flex">
            <span className={`inline-flex items-center border border-charcoal/20 px-4 py-2 text-xs font-medium hover:border-gold cursor-pointer ${busy ? "opacity-50" : ""}`}>
              {busy ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}
            </span>
            <input type="file" accept={TYPES.join(',')} onChange={onFile} disabled={busy} className="sr-only" />
          </label>
          {value && (
            <Button variant="text" size="sm" onClick={() => onChange({ imageUrl: null, imagePublicId: null })}>
              Remove image
            </Button>
          )}
          <p className="text-xs text-charcoal/50">JPG, PNG, WebP or GIF. Up to 5 MB.</p>
        </div>
      </div>
      {error && <Alert>{error}</Alert>}
    </div>
  );
}
