import { useEffect, useState } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ShowroomProvider } from './context/ShowroomContext';
import Header from './components/Header';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import EnquiryModal from './components/EnquiryModal';
import HomePage from './pages/HomePage';
import BrandsPage from './pages/BrandsPage';
import BrandPage from './pages/BrandPage';
import ProductDetailPage from './pages/ProductDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';

  const [enquiryState, setEnquiryState] = useState({
    isOpen: false,
    brandId: null,
    productId: null,
    productName: '',
    selectedVariant: '',
  });

  const openEnquiry = (opts = {}) => {
    setEnquiryState({
      isOpen: true,
      brandId: opts.brandId || null,
      productId: opts.productId || null,
      productName: opts.productName || '',
      selectedVariant: opts.selectedVariant || '',
    });
  };

  const closeEnquiry = () => {
    setEnquiryState((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <div
      className={
        isHomePage
          ? 'h-[100dvh] flex flex-col overflow-hidden bg-navy-950'
          : 'min-h-screen flex flex-col bg-slate-50'
      }
    >
      <ScrollToTop />
      <Header />
      <div className={isHomePage ? 'flex-1 min-h-0 flex flex-col' : 'flex-1'}>
        <Routes>
          <Route path="/" element={<HomePage onOpenEnquiry={openEnquiry} />} />
          <Route path="/brands" element={<BrandsPage />} />
          <Route path="/brands/:brandSlug" element={<BrandPage onOpenEnquiry={openEnquiry} />} />
          <Route
            path="/products/:idOrSlug"
            element={<ProductDetailPage onOpenEnquiry={openEnquiry} />}
          />
          <Route path="/about" element={<AboutPage onOpenEnquiry={openEnquiry} />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="*" element={<HomePage onOpenEnquiry={openEnquiry} />} />
        </Routes>
      </div>
      {!isHomePage && <Footer onOpenEnquiry={openEnquiry} />}
      <FloatingWhatsApp onOpenEnquiry={openEnquiry} hideOnMobile={isHomePage} />
      <EnquiryModal
        isOpen={enquiryState.isOpen}
        onClose={closeEnquiry}
        brandId={enquiryState.brandId}
        productId={enquiryState.productId}
        productName={enquiryState.productName}
        selectedVariant={enquiryState.selectedVariant}
      />
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <ShowroomProvider>
          <AppShell />
        </ShowroomProvider>
      </ToastProvider>
    </HashRouter>
  );
}
