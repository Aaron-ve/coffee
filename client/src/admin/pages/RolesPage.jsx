import { Check, Minus } from 'lucide-react';
import { PageHeader, Card } from '../components/ui.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const MATRIX = [
  { capability: 'View dashboard overview & system health', superAdmin: true, editor: true },
  { capability: 'Create, edit, duplicate, bulk-update menu items', superAdmin: true, editor: true },
  { capability: 'Manage categories & display ordering', superAdmin: true, editor: true },
  { capability: 'Manage gallery, images, and hero videos', superAdmin: true, editor: true },
  { capability: 'Edit homepage copy, contact info, opening hours', superAdmin: true, editor: true },
  { capability: 'Manage SEO metadata, branding, and announcement bar', superAdmin: true, editor: true },
  { capability: 'View & respond to customer messages', superAdmin: true, editor: true },
  { capability: 'View full activity audit logs', superAdmin: true, editor: true },
  { capability: 'Download QR digital menu codes', superAdmin: true, editor: true },
  { capability: 'Change own account password', superAdmin: true, editor: true },
  { capability: 'Create, edit, deactivate administrator accounts', superAdmin: true, editor: false },
  { capability: 'Assign Super Admin or Editor roles', superAdmin: true, editor: false },
  { capability: 'Export full database JSON backup', superAdmin: true, editor: false },
];

export default function RolesPage() {
  useDocumentMeta('Roles & Permissions', null);
  return (
    <>
      <PageHeader
        title="Roles & Permissions"
        description="Server-enforced access control rules applied on every protected API request."
      />
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-sm">
          <thead className="bg-cream/40 text-left text-xs uppercase tracking-eyebrow text-charcoal/60">
            <tr>
              <th className="px-5 py-3.5 font-medium">Permission</th>
              <th className="px-5 py-3.5 font-medium text-center w-36">Super Admin</th>
              <th className="px-5 py-3.5 font-medium text-center w-36">Editor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream">
            {MATRIX.map((row) => (
              <tr key={row.capability}>
                <td className="px-5 py-3.5">{row.capability}</td>
                <td className="px-5 py-3.5 text-center">
                  {row.superAdmin ? <Check size={16} className="inline text-emerald-700" aria-label="Allowed" /> : <Minus size={16} className="inline text-charcoal/30" aria-label="Denied" />}
                </td>
                <td className="px-5 py-3.5 text-center">
                  {row.editor ? <Check size={16} className="inline text-emerald-700" aria-label="Allowed" /> : <Minus size={16} className="inline text-charcoal/30" aria-label="Denied" />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <p className="mt-4 text-xs text-charcoal/60">
        All role checks are enforced on the Express API (`requireRole`). Deactivated users lose access immediately on their next request.
      </p>
    </>
  );
}
