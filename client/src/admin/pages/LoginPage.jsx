import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { Button, Field, Input, Alert } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

export default function LoginPage() {
  useDocumentMeta('Admin sign in', 'BUNA COFFEE administration');
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={location.state?.from || '/admin'} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form.email, form.password);
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-espresso flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <p className="font-display text-cream text-2xl tracking-[0.2em] text-center">BUNA</p>
        <p className="eyebrow text-center mt-2 mb-10">Administration</p>
        <form onSubmit={onSubmit} className="bg-ivory p-8 flex flex-col gap-6" noValidate>
          <h1 className="text-3xl">Sign in</h1>
          {error && <Alert>{error}</Alert>}
          <Field label="Email" htmlFor="email">
            <Input id="email" type="email" autoComplete="username" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label="Password" htmlFor="password">
            <Input id="password" type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </Field>
          <Button type="submit" disabled={busy} className="w-full">{busy ? 'Signing in…' : 'Sign in'}</Button>
          <p className="text-xs text-charcoal/50 text-center">Accounts are created by an administrator. There is no public sign-up.</p>
        </form>
      </div>
    </div>
  );
}
