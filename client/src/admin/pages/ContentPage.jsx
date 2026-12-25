import { useEffect, useState } from 'react';
import { apiGet, apiPut } from '../../services/api.js';
import ImageField from '../components/ImageField.jsx';
import VideoField from '../components/VideoField.jsx';
import { PageHeader, Card, Button, Field, Input, Textarea, Toggle, Alert, Spinner } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

// Only copy blocks that the public site actually reads are listed here.
const COPY_SECTIONS = [
  { key: 'hero', label: 'Homepage hero', titleLabel: 'Headline (use a line break for two lines)', bodyLabel: 'Introduction' },
  { key: 'story.intro', label: 'Our Story: introduction', titleLabel: 'Title', bodyLabel: 'Body' },
  { key: 'story.vision', label: 'Our Story: vision', titleLabel: 'Heading', bodyLabel: 'Statement' },
  { key: 'story.mission', label: 'Our Story: mission', titleLabel: 'Heading', bodyLabel: 'Statement' },
];

const CONTACT_FIELDS = [
  { key: 'contact.phone', label: 'Telephone', type: 'tel' },
  { key: 'contact.email', label: 'Email', type: 'email' },
  { key: 'contact.address', label: 'Physical address', type: 'text', textarea: true },
  { key: 'contact.mapsEmbedUrl', label: 'Google Maps embed URL', type: 'url', hint: 'From Google Maps: Share → Embed a map → copy the src URL.' },
  { key: 'social.instagram', label: 'Instagram URL', type: 'url' },
  { key: 'social.facebook', label: 'Facebook URL', type: 'url' },
  { key: 'social.tiktok', label: 'TikTok URL', type: 'url' },
];

const DAYS = [
  { dayOfWeek: 1, name: 'Monday' }, { dayOfWeek: 2, name: 'Tuesday' }, { dayOfWeek: 3, name: 'Wednesday' },
  { dayOfWeek: 4, name: 'Thursday' }, { dayOfWeek: 5, name: 'Friday' }, { dayOfWeek: 6, name: 'Saturday' },
  { dayOfWeek: 0, name: 'Sunday' },
];

function CopyEditor({ section, initial }) {
  const [form, setForm] = useState({ title: initial?.title ?? '', body: initial?.body ?? '', imageUrl: initial?.imageUrl ?? '', videoUrl: initial?.videoUrl ?? '' });
  const [status, setStatus] = useState({ tone: null, text: '' });
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatus({ tone: null, text: '' });
    try {
      await apiPut('/content', { key: section.key, title: form.title || null, body: form.body || null, imageUrl: form.imageUrl || null, videoUrl: form.videoUrl || null });
      setStatus({ tone: 'success', text: 'Saved. The public site shows this on its next load.' });
    } catch (err) {
      setStatus({ tone: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-6">
      <form onSubmit={save} className="flex flex-col gap-5">
        <div className="flex items-baseline justify-between">
          <h3 className="text-xl">{section.label}</h3>
          <span className="text-xs text-charcoal/50">Key: {section.key}</span>
        </div>
        <Field label={section.titleLabel} htmlFor={`${section.key}-title`}>
          <Textarea id={`${section.key}-title`} rows={2} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={200} />
        </Field>
        <Field label={section.bodyLabel} htmlFor={`${section.key}-body`}>
          <Textarea id={`${section.key}-body`} rows={4} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} maxLength={5000} />
        </Field>
        {section.key === 'hero' && (
          <div className="flex flex-col gap-5 border-t border-cream pt-5">
            <div className="flex flex-col gap-4 rounded-sm border border-charcoal/10 bg-cream/25 p-4">
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-espresso">Hero background image / poster</p>
              <ImageField
                label="Upload image file"
                value={form.imageUrl || null}
                folder="content"
                onChange={({ imageUrl }) => setForm((f) => ({ ...f, imageUrl: imageUrl ?? '' }))}
              />
              <Field label="Or paste image URL (link)" hint="Optional. Used as the hero background image and video poster fallback." htmlFor="hero-image-url">
                <Input id="hero-image-url" type="url" placeholder="https://…" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} maxLength={500} />
              </Field>
            </div>

            <div className="flex flex-col gap-4 rounded-sm border border-charcoal/10 bg-cream/25 p-4">
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-espresso">Hero background video (optional)</p>
              <VideoField
                label="Upload video file"
                value={form.videoUrl || null}
                poster={form.imageUrl || undefined}
                folder="content"
                onChange={({ videoUrl }) => setForm((f) => ({ ...f, videoUrl: videoUrl ?? '' }))}
              />
              <Field label="Or paste direct video URL (link)" hint="Direct MP4/WebM link (e.g. from Cloudinary or a CDN). Overrides the static image when set." htmlFor="hero-video-url">
                <Input id="hero-video-url" type="url" placeholder="https://…/buna-coffee-hero.mp4" value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} maxLength={1000} />
              </Field>
            </div>
          </div>
        )}
        {status.text && <Alert tone={status.tone === 'success' ? 'success' : 'error'}>{status.text}</Alert>}
        <div className="flex justify-end">
          <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save section'}</Button>
        </div>
      </form>
    </Card>
  );
}

export default function ContentPage() {
  useDocumentMeta('Content & Settings', null);
  const [tab, setTab] = useState('copy');
  const [content, setContent] = useState(null);
  const [settings, setSettings] = useState(null);
  const [hours, setHours] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [saveState, setSaveState] = useState({ tone: null, text: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([apiGet('/content'), apiGet('/settings'), apiGet('/hours')])
      .then(([c, s, h]) => {
        setContent(c.items);
        setSettings(s.values);
        const byDay = Object.fromEntries(h.items.map((r) => [r.dayOfWeek, r]));
        setHours(DAYS.map((d) => ({
          dayOfWeek: d.dayOfWeek,
          name: d.name,
          isClosed: byDay[d.dayOfWeek]?.isClosed ?? false,
          opensAt: byDay[d.dayOfWeek]?.opensAt ?? '08:00',
          closesAt: byDay[d.dayOfWeek]?.closesAt ?? '18:00',
        })));
      })
      .catch((e) => setLoadError(e.message));
  }, []);

  const saveSettings = async (e) => {
    e.preventDefault();
    setBusy(true);
    setSaveState({ tone: null, text: '' });
    try {
      const values = Object.fromEntries(CONTACT_FIELDS.map((f) => [f.key, settings[f.key] ?? '']));
      const res = await apiPut('/settings', { values });
      setSettings(res.values);
      setSaveState({ tone: 'success', text: 'Contact details saved.' });
    } catch (err) {
      setSaveState({ tone: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const saveHours = async (e) => {
    e.preventDefault();
    setBusy(true);
    setSaveState({ tone: null, text: '' });
    try {
      await apiPut('/hours', {
        days: hours.map((d) => ({
          dayOfWeek: d.dayOfWeek,
          isClosed: d.isClosed,
          opensAt: d.isClosed ? null : d.opensAt,
          closesAt: d.isClosed ? null : d.closesAt,
        })),
      });
      setSaveState({ tone: 'success', text: 'Opening hours saved.' });
    } catch (err) {
      setSaveState({ tone: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const tabs = [
    { id: 'copy', label: 'Site copy' },
    { id: 'contact', label: 'Contact & social' },
    { id: 'hours', label: 'Opening hours' },
  ];

  return (
    <>
      <PageHeader title="Content & Settings" description="Edit the words on the public site, its contact details, and its opening hours." />

      <div className="flex gap-1 border-b border-cream mb-8 overflow-x-auto" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            type="button"
            onClick={() => { setTab(t.id); setSaveState({ tone: null, text: '' }); }}
            className={`px-5 py-3 text-sm whitespace-nowrap border-b-2 -mb-px transition-colors ${tab === t.id ? 'border-gold text-espresso' : 'border-transparent text-charcoal/60 hover:text-espresso'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loadError && <Alert>{loadError}</Alert>}
      {!content && !loadError && <Spinner />}

      {content && tab === 'copy' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {COPY_SECTIONS.map((s) => <CopyEditor key={s.key} section={s} initial={content[s.key]} />)}
        </div>
      )}

      {settings && tab === 'contact' && (
        <Card className="p-6">
          <form onSubmit={saveSettings} className="grid gap-6 md:grid-cols-2" noValidate>
            {CONTACT_FIELDS.map((f) => (
              <div key={f.key} className={f.textarea ? 'md:col-span-2' : ''}>
                <Field label={f.label} hint={f.hint} htmlFor={f.key}>
                  {f.textarea ? (
                    <Textarea id={f.key} rows={2} value={settings[f.key] ?? ''} onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })} />
                  ) : (
                    <Input id={f.key} type={f.type} value={settings[f.key] ?? ''} onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })} maxLength={500} />
                  )}
                </Field>
              </div>
            ))}
            {saveState.text && <div className="md:col-span-2"><Alert tone={saveState.tone === 'success' ? 'success' : 'error'}>{saveState.text}</Alert></div>}
            <div className="md:col-span-2 flex justify-end">
              <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save contact details'}</Button>
            </div>
          </form>
        </Card>
      )}

      {hours && tab === 'hours' && (
        <Card className="p-6">
          <form onSubmit={saveHours} className="flex flex-col gap-4">
            {hours.map((d, i) => (
              <div key={d.dayOfWeek} className="grid gap-4 md:grid-cols-[160px_120px_1fr_1fr] items-end border-b border-cream pb-4 last:border-0">
                <p className="font-medium pt-2">{d.name}</p>
                <Toggle checked={!d.isClosed} onChange={(open) => setHours(hours.map((x, j) => (j === i ? { ...x, isClosed: !open } : x)))} label={d.isClosed ? 'Closed' : 'Open'} />
                <Field label="Opens" htmlFor={`open-${d.dayOfWeek}`}>
                  <Input id={`open-${d.dayOfWeek}`} type="time" disabled={d.isClosed} value={d.opensAt ?? ''} onChange={(e) => setHours(hours.map((x, j) => (j === i ? { ...x, opensAt: e.target.value } : x)))} />
                </Field>
                <Field label="Closes" htmlFor={`close-${d.dayOfWeek}`}>
                  <Input id={`close-${d.dayOfWeek}`} type="time" disabled={d.isClosed} value={d.closesAt ?? ''} onChange={(e) => setHours(hours.map((x, j) => (j === i ? { ...x, closesAt: e.target.value } : x)))} />
                </Field>
              </div>
            ))}
            {saveState.text && <Alert tone={saveState.tone === 'success' ? 'success' : 'error'}>{saveState.text}</Alert>}
            <div className="flex justify-end">
              <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save opening hours'}</Button>
            </div>
          </form>
        </Card>
      )}
    </>
  );
}
