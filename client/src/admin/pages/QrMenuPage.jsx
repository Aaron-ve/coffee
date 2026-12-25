import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Copy, Check, ExternalLink } from 'lucide-react';
import { PageHeader, Card, Button, Field, Input, Alert } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

export default function QrMenuPage() {
  useDocumentMeta('QR Digital Menu', null);
  const defaultUrl = `${window.location.origin}/menu`;
  const [url, setUrl] = useState(defaultUrl);
  const [pngUrl, setPngUrl] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const clean = url.trim();
    if (!clean) {
      setPngUrl('');
      setSvgMarkup('');
      return;
    }
    let cancelled = false;
    Promise.all([
      QRCode.toDataURL(clean, { width: 1024, margin: 2, color: { dark: '#1a120b', light: '#fbf7f0' } }),
      QRCode.toString(clean, { type: 'svg', margin: 2, color: { dark: '#1a120b', light: '#fbf7f0' } }),
    ])
      .then(([png, svg]) => {
        if (!cancelled) {
          setPngUrl(png);
          setSvgMarkup(svg);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not generate QR code.');
      });
    return () => { cancelled = true; };
  }, [url]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy automatically. Select the URL and copy it manually.');
    }
  };

  const downloadSvg = () => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'buna-coffee-menu-qr.svg';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <>
      <PageHeader
        title="QR Digital Menu"
        description="Print this QR code once for your tables. Any menu edits you publish appear immediately without regenerating the code."
      />

      {error && <div className="mb-6"><Alert>{error}</Alert></div>}

      <div className="grid gap-8 lg:grid-cols-[360px_1fr] items-start">
        <Card className="p-6 flex flex-col items-center text-center">
          <div className="w-full max-w-[280px] aspect-square bg-[#fbf7f0] border border-cream p-3 flex items-center justify-center">
            {pngUrl ? (
              <img src={pngUrl} alt="Scannable QR code for the Buna Coffee digital menu" className="h-full w-full object-contain" />
            ) : (
              <span className="text-xs text-charcoal/50">Enter a menu URL</span>
            )}
          </div>
          <p className="font-display text-xl tracking-[0.18em] text-espresso mt-5">BUNA COFFEE</p>
          <p className="text-[10px] uppercase tracking-[0.3em] text-gold mt-1">Scan for our live menu</p>

          <div className="mt-6 flex flex-wrap justify-center gap-3 w-full">
            {pngUrl && (
              <a
                href={pngUrl}
                download="buna-coffee-menu-qr.png"
                className="inline-flex items-center gap-2 bg-espresso px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-cream hover:bg-coffee transition-colors"
              >
                <Download size={14} /> Download PNG
              </a>
            )}
            {svgMarkup && (
              <Button variant="ghost" size="sm" onClick={downloadSvg}>
                <Download size={14} /> SVG
              </Button>
            )}
          </div>
        </Card>

        <Card className="p-6 flex flex-col gap-6">
          <Field
            label="Menu URL encoded in QR code"
            hint="Use your public live domain (for example https://your-domain.com/menu) before printing."
            htmlFor="qr-url"
          >
            <Input
              id="qr-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </Field>

          <div className="flex flex-wrap gap-3">
            <Button variant="ghost" onClick={copyLink}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy menu link'}
            </Button>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-charcoal/20 px-4 py-2 text-xs font-medium hover:border-gold transition-colors"
            >
              <ExternalLink size={14} /> Open live menu
            </a>
          </div>

          <div className="border-t border-cream pt-5 text-sm text-charcoal/70 leading-relaxed space-y-2">
            <p className="font-medium text-espresso">Printing tips</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Use the <strong>SVG</strong> file for professional print shops (sharp at any size).</li>
              <li>Use the <strong>PNG</strong> (1024×1024) for flyers, menus, or social posts.</li>
              <li>Keep a quiet margin around the QR code and test-scan with a phone camera before printing in bulk.</li>
            </ul>
          </div>
        </Card>
      </div>
    </>
  );
}
