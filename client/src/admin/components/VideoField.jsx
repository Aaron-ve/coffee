import { useState } from 'react';
import { apiPost } from '../../services/api.js';
import { getYouTubeEmbedUrl } from '../../lib/videoUrl.js';
import { Button, Alert } from './ui.jsx';

const MAX_BYTES = 20 * 1024 * 1024;
const TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('The video file could not be read.'));
    reader.readAsDataURL(file);
  });

export default function VideoField({ value, poster, onChange, folder = 'content', label = 'Upload video file' }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    if (!TYPES.includes(file.type)) return setError('Upload an MP4, WebM or MOV video file.');
    if (file.size > MAX_BYTES) return setError('Video must be 20 MB or smaller.');

    setBusy(true);
    try {
      const dataUrl = await readAsDataUrl(file);
      const res = await apiPost('/admin/uploads', { dataUrl, folder });
      onChange({ videoUrl: res.url, videoPublicId: res.publicId });
    } catch (err) {
      setError(err.message || 'Video upload failed. You can also paste a direct MP4/WebM link below.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <span className="text-xs uppercase tracking-eyebrow text-charcoal/70">{label}</span>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex">
            <span className={`inline-flex items-center border border-charcoal/20 px-4 py-2 text-xs font-medium hover:border-gold cursor-pointer ${busy ? 'opacity-50' : ''}`}>
              {busy ? 'Uploading video…' : value ? 'Replace video file' : 'Upload video file'}
            </span>
            <input type="file" accept={TYPES.join(',')} onChange={onFile} disabled={busy} className="sr-only" />
          </label>
          {value && (
            <Button variant="text" size="sm" onClick={() => onChange({ videoUrl: null, videoPublicId: null })}>
              Remove video
            </Button>
          )}
        </div>
        <p className="text-xs text-charcoal/50">MP4, WebM or MOV up to 20 MB (requires Cloudinary), or paste a direct MP4/WebM or YouTube link below.</p>
        {value && (() => {
          const ytEmbed = getYouTubeEmbedUrl(value, { controls: true });
          if (ytEmbed) {
            return (
              <iframe
                src={ytEmbed}
                title="YouTube video preview"
                className="w-full aspect-video max-h-64 bg-black border border-charcoal/10"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            );
          }
          return (
            <video
              src={value}
              poster={poster || undefined}
              controls
              muted
              playsInline
              className="w-full max-h-64 bg-black object-contain border border-charcoal/10"
            />
          );
        })()}
      </div>
      {error && <Alert>{error}</Alert>}
    </div>
  );
}
