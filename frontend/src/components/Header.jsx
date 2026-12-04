import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Zap, ChevronRight, MapPin } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShowroom } from '../context/ShowroomContext';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { showroom } = useShowroom();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionNav = (sectionId) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navItems = [
    {
      label: 'Home',
      action: () => {
        setMobileOpen(false);
        navigate('/');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    { label: 'Brands', action: () => handleSectionNav('brands') },
    { label: 'About Us', action: () => handleSectionNav('about') },
    { label: 'Contact', action: () => handleSectionNav('contact') },
  ];

  return (
    <header className="sticky top-0 z-40 glass-nav border-b border-slate-200/90 shadow-sm">
      <div className="bg-navy-900 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="font-semibold tracking-wide text-eco-400">
              {showroom.subtitle || 'Sales | Service | Spares'}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-electric-400" />
              South Raja Street, Chennimalai – 638051
            </span>
          </div>
          <span className="italic text-slate-200 font-medium">
            &ldquo;{showroom.tagline || 'Ride Smart... Live Better...'}&rdquo;
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-3">
          {/* Showroom Logo & Name */}
          <Link
            to="/"
            className="flex items-center gap-3 group"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-navy-900 via-navy-700 to-electric-600 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Zap className="w-6 h-6 text-eco-400 fill-eco-400/20" />
            </div>
            <div>
              <div className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-navy-900 leading-none">
                {showroom.showroomName || 'NEW INDIA MOTORS'}
              </div>
              <div className="text-[11px] font-semibold text-electric-600 tracking-wider uppercase mt-1">
                {showroom.subtitle || 'Sales | Service | Spares'}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="text-sm font-semibold text-slate-700 hover:text-electric-600 transition-colors"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleSectionNav('brands')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 hover:bg-electric-600 text-white text-sm font-semibold px-5 py-2.5 shadow-sm hover:shadow-md transition-all"
            >
              Explore Scooters
              <ChevronRight className="w-4 h-4" />
            </button>
          </nav>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center p-2.5 rounded-xl text-navy-900 hover:bg-slate-100 transition-colors"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden border-t border-slate-200 bg-white"
          >
            <div className="px-4 py-4 space-y-1.5">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="w-full text-left px-4 py-3 rounded-xl text-base font-semibold text-slate-800 hover:bg-slate-100 hover:text-electric-600 transition-colors"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleSectionNav('brands')}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 text-white text-base font-semibold px-5 py-3 shadow-sm"
              >
                Explore Scooters
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
