import { useState } from 'react';
import { Download, ShieldCheck } from 'lucide-react';
import { apiGet } from '../../services/api.js';
import { PageHeader, Card, Button, Alert } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

export default function BackupPage() {
  useDocumentMeta('Backup & Recovery', null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ tone: null, text: '' });

  const downloadBackup = async () => {
    setBusy(true);
    setStatus({ tone: null, text: '' });
    try {
      const payload = await apiGet('/admin/backup');
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `buna-coffee-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus({
        tone: 'success',
        text: `Backup downloaded (${payload.data.products.length} products, ${payload.data.categories.length} categories, ${payload.data.gallery.length} gallery items, ${payload.data.messages.length} messages).`,
      });
    } catch (err) {
      setStatus({ tone: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Backup & Recovery"
        description="Download a complete JSON snapshot of your menu, categories, gallery, website copy, settings, opening hours, and customer messages."
      />
      <Card className="p-6 max-w-2xl flex flex-col gap-5">
        <div className="flex items-start gap-3">
          <ShieldCheck size={20} className="text-gold shrink-0 mt-0.5" />
          <div className="text-sm text-charcoal/80 leading-relaxed space-y-2">
            <p className="font-medium text-espresso">Super admin export</p>
            <p>
              Password hashes and authentication secrets are never included in backups. Every export is recorded in the Activity Logs.
            </p>
            <p className="text-charcoal/60">
              For full point-in-time database recovery, you can also create a database branch or snapshot directly inside your Neon PostgreSQL console.
            </p>
          </div>
        </div>
        {status.text && <Alert tone={status.tone === 'success' ? 'success' : 'error'}>{status.text}</Alert>}
        <div>
          <Button variant="gold" onClick={downloadBackup} disabled={busy}>
            <Download size={15} /> {busy ? 'Preparing backup…' : 'Download JSON backup'}
          </Button>
        </div>
      </Card>
    </>
  );
}
