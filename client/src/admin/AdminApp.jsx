import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import AdminLayout from './AdminLayout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import WebsiteBuilderPage from './pages/WebsiteBuilderPage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import CategoriesPage from './pages/CategoriesPage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import ContentPage from './pages/ContentPage.jsx';
import MessagesPage from './pages/MessagesPage.jsx';
import ActivityLogsPage from './pages/ActivityLogsPage.jsx';
import QrMenuPage from './pages/QrMenuPage.jsx';
import MediaLibraryPage from './pages/MediaLibraryPage.jsx';
import SeoPage from './pages/SeoPage.jsx';
import RolesPage from './pages/RolesPage.jsx';
import BackupPage from './pages/BackupPage.jsx';
import UsersPage from './pages/UsersPage.jsx';
import AccountPage from './pages/AccountPage.jsx';
import { Spinner } from './components/ui.jsx';

function RequireAuth({ children }) {
  const { status, user } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <div className="min-h-screen flex items-center justify-center"><Spinner label="Checking your session" /></div>;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return children;
}

function RequireRole({ role, children }) {
  const { user } = useAuth();
  if (role === 'SUPER_ADMIN' && user?.role !== 'SUPER_ADMIN') return <Navigate to="/admin" replace />;
  return children;
}

function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<RequireAuth><AdminLayout /></RequireAuth>}>
        <Route index element={<DashboardPage />} />
        <Route path="builder" element={<WebsiteBuilderPage />} />
        <Route path="menu" element={<ProductsPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="qr" element={<QrMenuPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="media" element={<MediaLibraryPage />} />
        <Route path="gallery" element={<GalleryPage />} />
        <Route path="content" element={<ContentPage />} />
        <Route path="seo" element={<SeoPage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="activity" element={<ActivityLogsPage />} />
        <Route path="roles" element={<RolesPage />} />
        <Route path="backup" element={<RequireRole role="SUPER_ADMIN"><BackupPage /></RequireRole>} />
        <Route path="users" element={<RequireRole role="SUPER_ADMIN"><UsersPage /></RequireRole>} />
        <Route path="account" element={<AccountPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <AdminRoutes />
    </AuthProvider>
  );
}
