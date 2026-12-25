import { useState } from 'react';
import { apiPut } from '../../services/api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { PageHeader, Card, Button, Field, Input, Alert, fieldError } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

export default function AccountPage() {
  useDocumentMeta('Account', null);
  const { user } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ tone: null, text: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage({ tone: null, text: '' });
    if (form.newPassword !== form.confirm) {
      setErrors({ confirm: ['The passwords do not match.'] });
      return;
    }
    setBusy(true);
    try {
      await apiPut('/auth/password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
      setMessage({ tone: 'success', text: 'Your password has been changed.' });
    } catch (err) {
      setErrors(err.details || {});
      setMessage({ tone: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Account" description="Your sign-in details and password." />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Card className="p-6 h-fit">
          <p className="text-xs uppercase tracking-eyebrow text-charcoal/60">Signed in as</p>
          <p className="font-display text-2xl mt-2">{user.name}</p>
          <p className="text-sm text-charcoal/70 mt-1">{user.email}</p>
          <p className="text-sm mt-4">Role: {user.role === 'SUPER_ADMIN' ? 'Super admin' : 'Editor'}</p>
        </Card>

        <Card className="p-6">
          <h2 className="text-2xl mb-6">Change password</h2>
          <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
            {message.text && <Alert tone={message.tone === 'success' ? 'success' : 'error'}>{message.text}</Alert>}
            <Field label="Current password" error={fieldError(errors, 'currentPassword')} htmlFor="a-current">
              <Input id="a-current" type="password" autoComplete="current-password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
            </Field>
            <Field label="New password" hint="At least 12 characters." error={fieldError(errors, 'newPassword')} htmlFor="a-new">
              <Input id="a-new" type="password" autoComplete="new-password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
            </Field>
            <Field label="Confirm new password" error={fieldError(errors, 'confirm')} htmlFor="a-confirm">
              <Input id="a-confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
            </Field>
            <div className="flex justify-end">
              <Button type="submit" disabled={busy || !form.currentPassword || form.newPassword.length < 12}>{busy ? 'Updating…' : 'Update password'}</Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
