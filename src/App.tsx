import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import OrderStatusPage from './pages/OrderStatusPage';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ScrollToTop from './components/common/ScrollToTop';
import FloatingPizzas from './components/common/FloatingPizzas';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import PromotionsPage from './pages/PromotionsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/admin/LoginPage';
import AdminLayout from './pages/admin/AdminLayout';
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const OrdersPage = lazy(() => import('./pages/admin/OrdersPage'));
const ProductsPage = lazy(() => import('./pages/admin/ProductsPage'));
const CategoriesPage = lazy(() => import('./pages/admin/CategoriesPage'));
const AdminPromotionsPage = lazy(() => import('./pages/admin/AdminPromotionsPage'));
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage'));

function PublicLayout() {
  return (
    <>
      <FloatingPizzas />
      <Navbar />
      <main className="min-h-screen">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, isLoading, profileError, signOut } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-terracotta border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace />;
  if (profileError || !isAdmin) {
    return (
      <main className="mx-auto max-w-lg px-4 pt-28 text-center">
        <h1 className="font-serif text-3xl">Acceso administrativo</h1>
        <p className="mt-4" role="alert">{profileError ? 'No pudimos verificar el perfil. Vuelve a cargar la página.' : 'Esta cuenta no tiene permisos de administración.'}</p>
        <button type="button" className="mt-6 underline" onClick={() => void signOut().catch(() => window.location.reload())}>Cerrar sesión</button>
      </main>
    );
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MotionConfig reducedMotion="user">
          <CartProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                style: { background: '#30231D', color: '#F5EBDD', borderRadius: '12px' },
              }}
            />
            <ScrollToTop />
            <Suspense fallback={<p className="p-8" role="status">Cargando…</p>}>
              <Routes>
                {/* Public */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/menu" element={<MenuPage />} />
                  <Route path="/carrito" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/pedido" element={<OrderStatusPage />} />
                  <Route path="/promociones" element={<PromotionsPage />} />
                  <Route path="/nosotros" element={<AboutPage />} />
                  <Route path="/contacto" element={<ContactPage />} />
                </Route>

                {/* Admin */}
                <Route path="/admin/login" element={<LoginPage />} />
                <Route
                  path="/admin"
                  element={
                    <RequireAdmin>
                      <AdminLayout />
                    </RequireAdmin>
                  }
                >
                  <Route index element={<DashboardPage />} />
                  <Route path="pedidos" element={<OrdersPage />} />
                  <Route path="productos" element={<ProductsPage />} />
                  <Route path="categorias" element={<CategoriesPage />} />
                  <Route path="promociones" element={<AdminPromotionsPage />} />
                  <Route path="configuracion" element={<SettingsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </CartProvider>
        </MotionConfig>
      </AuthProvider>
    </BrowserRouter>
  );
}
