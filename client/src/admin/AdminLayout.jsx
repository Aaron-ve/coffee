import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Coffee, Tags, Images, FileText, Mail, Users, UserCog, LogOut, QrCode, History, FolderOpen, Globe, Shield, DatabaseBackup, LayoutTemplate } from 'lucide-react';
import { useAuth } from './auth/AuthContext.jsx';
import { Button } from './components/ui.jsx';

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/builder', label: 'Website Builder', icon: LayoutTemplate },
  { to: '/admin/menu', label: 'Menu Management', icon: Coffee },
  { to: '/admin/qr', label: 'QR Digital Menu', icon: QrCode },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/media', label: 'Media Library', icon: FolderOpen },
  { to: '/admin/gallery', label: 'Gallery', icon: Images },
  { to: '/admin/content', label: 'Content & Settings', icon: FileText },
  { to: '/admin/seo', label: 'SEO & Branding', icon: Globe },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/activity', label: 'Activity Logs', icon: History },
  { to: '/admin/roles', label: 'Roles & Permissions', icon: Shield },
  { to: '/admin/backup', label: 'Backup & Export', icon: DatabaseBackup, superOnly: true },
  { to: '/admin/users', label: 'Users', icon: Users, superOnly: true },
  { to: '/admin/account', label: 'Account', icon: UserCog },
];

export default function AdminLayout() {
  const { user, logout, isSuperAdmin } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const links = NAV.filter((n) => !n.superOnly || isSuperAdmin);

  return (
    <div className="min-h-screen bg-ivory text-charcoal lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-espresso text-cream lg:min-h-screen lg:sticky lg:top-0 flex flex-col">
        <div className="px-6 py-6 border-b border-cream/10">
          <p className="font-display text-xl tracking-[0.2em]">BUNA</p>
          <p className="text-[11px] uppercase tracking-eyebrow text-gold mt-1">Admin</p>
        </div>
        <nav aria-label="Admin" className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible px-3 py-3">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 text-sm whitespace-nowrap transition-colors ${
                  isActive ? 'bg-coffee text-gold' : 'text-cream/75 hover:text-cream hover:bg-coffee/60'
                }`
              }
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto px-6 py-5 border-t border-cream/10 hidden lg:block">
          <p className="text-sm">{user?.name}</p>
          <p className="text-xs text-cream/60 mb-4">{user?.role === 'SUPER_ADMIN' ? 'Super admin' : 'Editor'}</p>
          <Button variant="ghost" size="sm" onClick={onLogout} className="!text-cream !border-cream/30 w-full">
            <LogOut size={14} /> Sign out
          </Button>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex items-center justify-between px-6 py-3 border-b border-cream lg:hidden bg-white">
          <p className="text-sm">{user?.name}</p>
          <button type="button" onClick={onLogout} className="text-sm text-espresso underline underline-offset-4">Sign out</button>
        </div>
        <main id="admin-main" className="px-6 md:px-10 py-10 max-w-6xl">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
