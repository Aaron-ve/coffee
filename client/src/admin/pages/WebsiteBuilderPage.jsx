import { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Eye, EyeOff, Monitor, Tablet, Smartphone, RotateCcw, Save, Rocket } from 'lucide-react';
import { apiGet, apiPut } from '../../services/api.js';
import {
  DEFAULT_HOME_PHOTOS, DEFAULT_HOME_SECTIONS, mergeHomeSections,
  TEXT_SIZE_OPTIONS, FONT_STYLE_OPTIONS, TEXT_COLOR_OPTIONS, getHeadingStyle, getBodyStyle,
} from '../../data/homeDefaults.js';
import { getYouTubeEmbedUrl } from '../../lib/videoUrl.js';
import ImageField from '../components/ImageField.jsx';
import VideoField from '../components/VideoField.jsx';
import { PageHeader, Card, Button, Field, Input, Textarea, Select, Alert, Spinner } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const PREVIEW_WIDTHS = {
  desktop: 'w-full',
  tablet: 'max-w-[768px] mx-auto',
  mobile: 'max-w-[390px] mx-auto',
};

function BuilderPreview({ sections, viewport }) {
  return (
    <div className={`border border-charcoal/15 bg-[#0c0907] text-[#fbf5e9] overflow-hidden transition-all ${PREVIEW_WIDTHS[viewport]}`}>
      {sections.filter((s) => s.visible).map((s) => {
        if (s.id === 'hero') {
          const opacity = Math.min(90, Math.max(0, Number(s.overlayOpacity ?? 35))) / 100;
          const alignClass = s.alignment === 'center' ? 'items-center text-center mx-auto' : 'items-start text-left';
          return (
            <div key={s.id} className="relative min-h-[300px] overflow-hidden px-6 py-16 flex flex-col justify-center">
              {(() => {
                const ytEmbed = getYouTubeEmbedUrl(s.videoUrl);
                if (ytEmbed) {
                  return (
                    <iframe
                      src={ytEmbed}
                      title="Hero video preview"
                      className="pointer-events-none absolute inset-0 h-full w-full scale-[1.25] border-0"
                      allow="autoplay; encrypted-media"
                    />
                  );
                }
                if (s.videoUrl) {
                  return <video src={s.videoUrl} poster={s.imageUrl || DEFAULT_HOME_PHOTOS.hero} muted loop playsInline autoPlay className="absolute inset-0 h-full w-full object-cover" />;
                }
                return <img src={s.imageUrl || DEFAULT_HOME_PHOTOS.hero} alt="" className="absolute inset-0 h-full w-full object-cover" />;
              })()}
              <div className="absolute inset-0 bg-[#0c0907]" style={{ opacity }} />
              <div className={`relative z-10 flex flex-col ${alignClass} max-w-md`}>
                {s.eyebrow && <p className="text-[9px] uppercase tracking-[0.32em] text-[#e0bd88] mb-3">{s.eyebrow}</p>}
                <h3
                  style={getHeadingStyle(s, true)}
                  className="leading-[0.95] whitespace-pre-line [text-shadow:0_3px_18px_rgba(0,0,0,0.8)]"
                >
                  {s.heading}
                </h3>
                {s.description && (
                  <p style={getBodyStyle(s)} className="mt-3 leading-relaxed [text-shadow:0_2px_10px_rgba(0,0,0,0.85)]">
                    {s.description}
                  </p>
                )}
                <div className="mt-5 flex flex-wrap gap-2">
                  {s.ctaLabel && <span className="bg-[#c49a5a] px-4 py-2 text-[9px] font-semibold uppercase tracking-widest text-[#110c08]">{s.ctaLabel}</span>}
                  {s.secondaryCtaLabel && <span className="border border-white/40 px-4 py-2 text-[9px] uppercase tracking-widest text-white">{s.secondaryCtaLabel}</span>}
                </div>
              </div>
            </div>
          );
        }

        return (
          <div key={s.id} className="border-t border-white/10 px-6 py-10 bg-[#120e0b]">
            {s.eyebrow && <p className="text-[9px] uppercase tracking-[0.3em] text-[#c49a5a] mb-2">{s.eyebrow}</p>}
            <h4 style={getHeadingStyle(s, false)} className="leading-tight whitespace-pre-line">{s.heading}</h4>
            {s.description && <p style={getBodyStyle(s)} className="mt-2 line-clamp-3 whitespace-pre-line">{s.description}</p>}
            {s.ctaLabel && (
              <span className="mt-4 inline-block border-b border-[#c49a5a] pb-1 text-[9px] uppercase tracking-widest text-[#e0bd88]">
                {s.ctaLabel} → {s.ctaHref}
              </span>
            )}
          </div>
        );
      })}
      {sections.every((s) => !s.visible) && (
        <div className="p-10 text-center text-xs text-white/60">All sections are currently hidden.</div>
      )}
    </div>
  );
}

export default function WebsiteBuilderPage() {
  useDocumentMeta('Website Builder', null);
  const [sections, setSections] = useState(null);
  const [selectedId, setSelectedId] = useState('hero');
  const [viewport, setViewport] = useState('desktop');
  const [hasDraft, setHasDraft] = useState(false);
  const [status, setStatus] = useState({ tone: null, text: '' });
  const [busy, setBusy] = useState('');

  useEffect(() => {
    apiGet('/content')
      .then((res) => {
        const items = res.items || {};
        const draftBody = items['home.draft']?.body;
        const liveBody = items['home.layout']?.body;
        setHasDraft(Boolean(draftBody));
        const loaded = mergeHomeSections(draftBody || liveBody);
        setSections(loaded);
      })
      .catch((e) => setStatus({ tone: 'error', text: e.message }));
  }, []);

  if (!sections) {
    return (
      <>
        <PageHeader title="Website Builder" description="Edit, reorder, hide, preview, draft, and publish every homepage section." />
        {status.text ? <Alert>{status.text}</Alert> : <Spinner label="Loading homepage builder" />}
      </>
    );
  }

  const active = sections.find((s) => s.id === selectedId) || sections[0];

  const updateSection = (id, patch) => {
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const move = (index, dir) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= sections.length) return;
    setSections((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const saveDraft = async () => {
    setBusy('draft');
    setStatus({ tone: null, text: '' });
    try {
      await apiPut('/content', { key: 'home.draft', title: 'Homepage Draft', body: JSON.stringify(sections) });
      setHasDraft(true);
      setStatus({ tone: 'success', text: 'Draft saved safely. The live public site has NOT changed yet.' });
    } catch (e) {
      setStatus({ tone: 'error', text: e.message });
    } finally {
      setBusy('');
    }
  };

  const publishLive = async () => {
    setBusy('publish');
    setStatus({ tone: null, text: '' });
    try {
      await apiPut('/content', { key: 'home.layout', title: 'Homepage Layout', body: JSON.stringify(sections) });
      await apiPut('/content', { key: 'home.draft', title: 'Homepage Draft', body: null });
      setHasDraft(false);
      setStatus({ tone: 'success', text: 'Published! Your live homepage now reflects these sections.' });
    } catch (e) {
      setStatus({ tone: 'error', text: e.message });
    } finally {
      setBusy('');
    }
  };

  const resetDefaults = () => {
    if (!window.confirm('Reset all homepage sections back to the default layout? Click Publish afterward to apply live.')) return;
    setSections(DEFAULT_HOME_SECTIONS.map((s) => ({ ...s })));
    setStatus({ tone: 'info', text: 'Reset in editor. Save as draft or click Publish to apply.' });
  };

  return (
    <>
      <PageHeader
        title="Website Builder"
        description="Reorder, hide, edit, and preview every homepage section across desktop, tablet, and mobile before publishing live."
        actions={(
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" onClick={resetDefaults} disabled={Boolean(busy)}>
              <RotateCcw size={14} /> Reset
            </Button>
            <Button variant="ghost" size="sm" onClick={saveDraft} disabled={Boolean(busy)}>
              <Save size={14} /> {busy === 'draft' ? 'Saving…' : 'Save draft'}
            </Button>
            <Button variant="gold" size="sm" onClick={publishLive} disabled={Boolean(busy)}>
              <Rocket size={14} /> {busy === 'publish' ? 'Publishing…' : 'Publish live'}
            </Button>
          </div>
        )}
      />

      {hasDraft && (
        <div className="mb-4">
          <Alert tone="info">You have unpublished draft changes loaded. Preview them below, then click <strong>Publish live</strong> when ready.</Alert>
        </div>
      )}
      {status.text && <div className="mb-6"><Alert tone={status.tone === 'success' ? 'success' : status.tone === 'info' ? 'info' : 'error'}>{status.text}</Alert></div>}

      <div className="grid gap-6 xl:grid-cols-[300px_1fr] mb-10">
        {/* Section Order & Visibility */}
        <Card className="p-4 h-fit">
          <p className="text-xs uppercase tracking-eyebrow text-charcoal/60 mb-3 px-1">Homepage Sections</p>
          <div className="flex flex-col gap-2">
            {sections.map((s, idx) => (
              <div
                key={s.id}
                className={`flex items-center gap-2 border px-3 py-2.5 text-sm transition-colors ${
                  selectedId === s.id ? 'border-gold bg-cream/40' : 'border-cream bg-white hover:bg-cream/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  className="flex-1 text-left font-medium truncate"
                >
                  {s.label}
                </button>
                <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-1 text-charcoal/60 hover:text-espresso disabled:opacity-25" aria-label={`Move ${s.label} up`}>
                  <ArrowUp size={14} />
                </button>
                <button type="button" onClick={() => move(idx, 1)} disabled={idx === sections.length - 1} className="p-1 text-charcoal/60 hover:text-espresso disabled:opacity-25" aria-label={`Move ${s.label} down`}>
                  <ArrowDown size={14} />
                </button>
                <button type="button" onClick={() => updateSection(s.id, { visible: !s.visible })} className={`p-1 ${s.visible ? 'text-emerald-700' : 'text-charcoal/35'}`} aria-label={s.visible ? `Hide ${s.label}` : `Show ${s.label}`}>
                  {s.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
            ))}
          </div>
        </Card>

        {/* Active Section Editor */}
        {active && (
          <Card className="p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-cream pb-3">
              <div>
                <h2 className="text-2xl">{active.label}</h2>
                <p className="text-xs text-charcoal/50 mt-0.5">Section ID: {active.id}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => updateSection(active.id, { visible: !active.visible })}>
                {active.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                {active.visible ? 'Visible' : 'Hidden'}
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Eyebrow label" htmlFor="wb-eyebrow">
                <Input id="wb-eyebrow" value={active.eyebrow ?? ''} onChange={(e) => updateSection(active.id, { eyebrow: e.target.value })} maxLength={120} />
              </Field>
              {active.id === 'hero' && (
                <Field label="Text alignment" htmlFor="wb-align">
                  <Select id="wb-align" value={active.alignment || 'left'} onChange={(e) => updateSection(active.id, { alignment: e.target.value })}>
                    <option value="left">Left aligned (leaves video open on right)</option>
                    <option value="center">Center</option>
                  </Select>
                </Field>
              )}
            </div>

            <Field label="Heading" htmlFor="wb-heading">
              <Textarea id="wb-heading" rows={2} value={active.heading ?? ''} onChange={(e) => updateSection(active.id, { heading: e.target.value })} maxLength={200} />
            </Field>

            <Field label="Description" htmlFor="wb-desc">
              <Textarea id="wb-desc" rows={3} value={active.description ?? ''} onChange={(e) => updateSection(active.id, { description: e.target.value })} maxLength={2000} />
            </Field>

            <div className="flex flex-col gap-4 border-t border-cream pt-5">
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-espresso">Heading typography</p>
              <div className="grid gap-4 md:grid-cols-3">
                <Field label="Heading size" htmlFor="wb-h-size">
                  <Select id="wb-h-size" value={active.headingSize || 'lg'} onChange={(e) => updateSection(active.id, { headingSize: e.target.value })}>
                    {TEXT_SIZE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </Select>
                </Field>
                <Field label="Heading font style" htmlFor="wb-font">
                  <Select id="wb-font" value={active.fontStyle || 'serif'} onChange={(e) => updateSection(active.id, { fontStyle: e.target.value })}>
                    {FONT_STYLE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </Select>
                </Field>
                <Field label="Heading color" htmlFor="wb-color">
                  <Select id="wb-color" value={active.textColor || 'cream'} onChange={(e) => updateSection(active.id, { textColor: e.target.value })}>
                    {TEXT_COLOR_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </Select>
                </Field>
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-cream pt-5">
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-espresso">Description typography</p>
              <div className="grid gap-4 md:grid-cols-3">
                <Field label="Description size" htmlFor="wb-b-size">
                  <Select id="wb-b-size" value={active.bodySize || 'md'} onChange={(e) => updateSection(active.id, { bodySize: e.target.value })}>
                    <option value="sm">Small</option>
                    <option value="md">Medium (Default)</option>
                    <option value="lg">Large</option>
                    <option value="xl">Extra Large</option>
                  </Select>
                </Field>
                <Field label="Description font style" htmlFor="wb-b-font">
                  <Select id="wb-b-font" value={active.bodyFontStyle || 'sans'} onChange={(e) => updateSection(active.id, { bodyFontStyle: e.target.value })}>
                    <option value="sans">Modern Clean Sans (Default)</option>
                    <option value="sans-bold">Bold Sans</option>
                    <option value="serif">Elegant Serif</option>
                    <option value="italic">Editorial Italic Serif</option>
                  </Select>
                </Field>
                <Field label="Description color" htmlFor="wb-b-color">
                  <Select id="wb-b-color" value={active.bodyColor || 'cream'} onChange={(e) => updateSection(active.id, { bodyColor: e.target.value })}>
                    {TEXT_COLOR_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </Select>
                </Field>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Primary button text" htmlFor="wb-cta-label">
                <Input id="wb-cta-label" value={active.ctaLabel ?? ''} onChange={(e) => updateSection(active.id, { ctaLabel: e.target.value })} />
              </Field>
              <Field label="Primary button link" htmlFor="wb-cta-href">
                <Input id="wb-cta-href" placeholder="/menu" value={active.ctaHref ?? ''} onChange={(e) => updateSection(active.id, { ctaHref: e.target.value })} />
              </Field>
              {(active.id === 'hero' || active.id === 'visit') && (
                <>
                  <Field label="Secondary button text" htmlFor="wb-cta2-label">
                    <Input id="wb-cta2-label" value={active.secondaryCtaLabel ?? ''} onChange={(e) => updateSection(active.id, { secondaryCtaLabel: e.target.value })} />
                  </Field>
                  <Field label="Secondary button link" htmlFor="wb-cta2-href">
                    <Input id="wb-cta2-href" placeholder="/story" value={active.secondaryCtaHref ?? ''} onChange={(e) => updateSection(active.id, { secondaryCtaHref: e.target.value })} />
                  </Field>
                </>
              )}
            </div>

            {active.id === 'hero' && (
              <Field label={`Dark overlay opacity: ${active.overlayOpacity ?? 35}%`} htmlFor="wb-overlay">
                <input
                  id="wb-overlay"
                  type="range"
                  min="0"
                  max="85"
                  value={active.overlayOpacity ?? 35}
                  onChange={(e) => updateSection(active.id, { overlayOpacity: Number(e.target.value) })}
                  className="w-full accent-gold"
                />
              </Field>
            )}

            {active.id !== 'featured' && (
              <div className="grid gap-5 border-t border-cream pt-5">
                <ImageField
                  label={active.id === 'hero' ? 'Hero image / video poster' : 'Section background image'}
                  folder="content"
                  value={active.imageUrl || null}
                  onChange={({ imageUrl }) => updateSection(active.id, { imageUrl: imageUrl ?? '' })}
                />
                <Field label="Or paste image URL" htmlFor="wb-img-url">
                  <Input id="wb-img-url" type="url" placeholder="https://…" value={active.imageUrl ?? ''} onChange={(e) => updateSection(active.id, { imageUrl: e.target.value })} />
                </Field>
              </div>
            )}

            {active.id === 'hero' && (
              <div className="grid gap-4 border-t border-cream pt-5">
                <VideoField
                  label="Hero background video file (optional)"
                  folder="content"
                  value={active.videoUrl || null}
                  poster={active.imageUrl || undefined}
                  onChange={({ videoUrl }) => updateSection(active.id, { videoUrl: videoUrl ?? '' })}
                />
                <Field label="Or paste MP4/WebM or YouTube video URL" htmlFor="wb-vid-url">
                  <Input id="wb-vid-url" type="url" placeholder="https://www.youtube.com/watch?v=… or https://…/video.mp4" value={active.videoUrl ?? ''} onChange={(e) => updateSection(active.id, { videoUrl: e.target.value })} />
                </Field>
              </div>
            )}
          </Card>
        )}
      </div>

      {/* Responsive Preview */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl">Live preview</h2>
            <p className="text-xs text-charcoal/55 mt-0.5">Preview changes before publishing live.</p>
          </div>
          <div className="flex border border-cream">
            {[
              { id: 'desktop', label: 'Desktop', icon: Monitor },
              { id: 'tablet', label: 'Tablet', icon: Tablet },
              { id: 'mobile', label: 'Mobile', icon: Smartphone },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setViewport(id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs transition-colors ${
                  viewport === id ? 'bg-espresso text-cream' : 'text-charcoal/70 hover:bg-cream/40'
                }`}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-cream/40 p-4 overflow-x-auto">
          <BuilderPreview sections={sections} viewport={viewport} />
        </div>
      </Card>
    </>
  );
}
