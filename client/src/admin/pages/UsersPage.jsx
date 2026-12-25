import { useCallback, useEffect, useState } from 'react';
import { apiGet, apiPost, apiPatch } from '../../services/api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { PageHeader, Card, Button, Field, Input, Select, Toggle, Alert, fieldError } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const NEW = { name: '', email: '', password: '', role: 'EDITOR' };

export default function UsersPage() {
  useDocumentMeta('Users', null);
  const { user: me } = useAuth();
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(NEW);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ tone: null, text: '' });

  const load = useCallback(() => {
    apiGet('/admin/users').then((d) => setItems(d.items)).catch((e) => setMessage({ tone: 'error', text: e.message }));
  }, []);
  useEffect(() => { load(); }, [load]);

  const create = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage({ tone: null, text: '' });
    try {
      await apiPost('/admin/users', form);
      setForm(NEW);
      setMessage({ tone: 'success', text: 'User created. Share their password securely.' });
      load();
    } catch (err) {
      setErrors(err.details || {});
      setMessage({ tone: 'error', text: err.message });
    }
  };

  const update = async (u, patch) => {
    setMessage({ tone: null, text: '' });
    try {
      await apiPatch(`/admin/users/${u.id}`, patch);
      load();
    } catch (err) {
      setMessage({ tone: 'error', text: err.message });
    }
  };

  return (
    <>
      <PageHeader title="Users" description="Administrators who can sign in. Only super admins can manage users. There is no public sign-up." />
      {message.text && <div className="mb-6"><Alert tone={message.tone === 'success' ? 'success' : 'error'}>{message.text}</Alert></div>}

      <Card className="overflow-x-auto mb-10">
        <table className="w-full text-sm min-w-[720px]">
          <thead className="text-left text-xs uppercase tracking-eyebrow text-charcoal/60 bg-cream/40">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Active</th>
              <th className="px-4 py-3 font-medium">Last sign-in</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream">
            {items?.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-medium">{u.name} {u.id === me.id && <span className="text-xs text-gold ml-1">(you)</span>}</p>
                  <p className="text-xs text-charcoal/60">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <Select value={u.role} onChange={(e) => update(u, { role: e.target.value })} disabled={u.id === me.id} aria-label={`Role for ${u.name}`} className="!py-1.5">
                    <option value="SUPER_ADMIN">Super admin</option>
                    <option value="EDITOR">Editor</option>
                  </Select>
                </td>
                <td className="px-4 py-3">
                  <Toggle checked={u.isActive} onChange={(v) => update(u, { isActive: v })} disabled={u.id === me.id} label={u.isActive ? 'Yes' : 'No'} />
                </td>
                <td className="px-4 py-3 text-charcoal/60">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString('en-GB') : 'Never'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="p-6 max-w-2xl">
        <h2 className="text-2xl mb-6">Add a user</h2>
        <form onSubmit={create} className="grid gap-5 md:grid-cols-2" noValidate>
          <Field label="Name" error={fieldError(errors, 'name')} htmlFor="u-name">
            <Input id="u-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Email" error={fieldError(errors, 'email')} htmlFor="u-email">
            <Input id="u-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label="Temporary password" hint="At least 12 characters." error={fieldError(errors, 'password')} htmlFor="u-pass">
            <Input id="u-pass" type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </Field>
          <Field label="Role" htmlFor="u-role">
            <Select id="u-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="EDITOR">Editor: manage menu and content</option>
              <option value="SUPER_ADMIN">Super admin: also manage users</option>
            </Select>
          </Field>
          <div className="md:col-span-2 flex justify-end">
            <Button type="submit" disabled={!form.name || !form.email || form.password.length < 12}>Create user</Button>
          </div>
        </form>
      </Card>
    </>
  );
}
