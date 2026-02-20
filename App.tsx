import React, { useState, useEffect, Suspense } from 'react';
import { HashRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import UrgentBanner from './components/UrgentBanner';
import MobileStickyBar from './components/MobileStickyBar';
import AnalyticsTracker from './components/AnalyticsTracker';
import NewsletterPopup from './components/NewsletterPopup';
import Chatbot from './components/Chatbot';
import { Language } from './types';
import { MessageCircle, Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './admin/AuthContext';
import { RoleProvider, useRole } from './admin/contexts/RoleContext';

// Lazy load public pages
const Home = React.lazy(() => import('./pages/Home'));
const Cars = React.lazy(() => import('./pages/Cars'));
const Pricing = React.lazy(() => import('./pages/Pricing'));
const Reservation = React.lazy(() => import('./pages/Reservation'));
const About = React.lazy(() => import('./pages/About'));
const Contact = React.lazy(() => import('./pages/Contact'));
const FAQ = React.lazy(() => import('./pages/FAQ'));
const Terms = React.lazy(() => import('./pages/Terms'));
const Privacy = React.lazy(() => import('./pages/Privacy'));
const RentalConditions = React.lazy(() => import('./pages/RentalConditions'));
const Cancellation = React.lazy(() => import('./pages/Cancellation'));

// Lazy load admin pages
const AdminLogin = React.lazy(() => import('./admin/AdminLogin'));
const AdminLayout = React.lazy(() => import('./admin/AdminLayout'));

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-white">
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="animate-spin text-magic-burgundy w-12 h-12" />
      <span className="text-gray-400 text-sm tracking-widest uppercase">Loading Magic RC...</span>
    </div>
  </div>
);

// Protected route: redirects to login if not authenticated or not admin
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, loading: authLoading } = useAuth();
  const { isAdmin, isSuperAdmin, loading: roleLoading } = useRole();

  if (authLoading || roleLoading) {
    return (
      <div style={{
        minHeight: '100vh', background: '#0a0a0a',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div className="admin-spinner" style={{
          width: 40, height: 40, border: '3px solid #222',
          borderTopColor: '#800020', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/admin-login" replace />;
  }

  if (!isAdmin && !isSuperAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

// Auto-redirect from login if already authenticated
const AuthRedirect: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, loading: authLoading } = useAuth();
  const { isAdmin, isSuperAdmin, loading: roleLoading } = useRole();

  if (authLoading || roleLoading) return <PageLoader />;

  if (session) {
    if (isAdmin || isSuperAdmin) {
      return <Navigate to="/admin-dashboard" replace />;
    }
    // If logged in but not admin, let them see the login page to switch accounts
    // (Previously redirected to "/" which prevented admin login)
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('fr');

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <AuthProvider>
      <RoleProvider>
        <HashRouter>
          <ScrollToTop />
          <Routes>
            {/* ===== ADMIN ROUTES (no Navbar/Footer) ===== */}
            <Route path="/admin-login" element={
              <Suspense fallback={<PageLoader />}>
                <AuthRedirect><AdminLogin /></AuthRedirect>
              </Suspense>
            } />
            <Route path="/admin-dashboard" element={
              <Suspense fallback={<PageLoader />}>
                <ProtectedRoute><AdminLayout /></ProtectedRoute>
              </Suspense>
            } />
            {/* Redirect old /admin to new path */}
            <Route path="/admin" element={<Navigate to="/admin-login" replace />} />
            <Route path="/admin/*" element={<Navigate to="/admin-login" replace />} />
            {/* Correction for user typo in screenshot */}
            <Route path="/dashboard/admin" element={<Navigate to="/admin-dashboard" replace />} />

            {/* ===== PUBLIC ROUTES ===== */}
            <Route path="/*" element={
              <PublicLayout lang={lang} setLang={setLang} />
            } />
          </Routes>
        </HashRouter>
      </RoleProvider>
    </AuthProvider>
  );
};

// Separate component for public routes with Navbar/Footer
const PublicLayout: React.FC<{ lang: Language; setLang: (l: Language) => void }> = ({ lang, setLang }) => {
  return (
    <>
      <AnalyticsTracker />
      <div className={`flex flex-col min-h-screen font-sans bg-white text-gray-900 ${lang === 'ar' ? 'font-arabic' : ''}`}>
        <UrgentBanner />
        <Navbar lang={lang} setLang={setLang} />

        <main className="flex-grow">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home lang={lang} />} />
              <Route path="/cars" element={<Cars lang={lang} />} />
              <Route path="/pricing" element={<Pricing lang={lang} />} />
              <Route path="/reservation" element={<Reservation lang={lang} />} />
              <Route path="/about" element={<About lang={lang} />} />
              <Route path="/contact" element={<Contact lang={lang} />} />
              <Route path="/faq" element={<FAQ lang={lang} />} />
              <Route path="/terms" element={<Terms lang={lang} />} />
              <Route path="/privacy" element={<Privacy lang={lang} />} />
              <Route path="/conditions" element={<RentalConditions lang={lang} />} />
              <Route path="/cancellation" element={<Cancellation lang={lang} />} />
            </Routes>
          </Suspense>
        </main>

        <NewsletterPopup />
        <Chatbot />
        <Footer lang={lang} />
        <MobileStickyBar />
      </div>
    </>
  );
};

export default App;