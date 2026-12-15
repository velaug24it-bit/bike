import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronRight, MapPin, Phone, Mail } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShowroom } from '../context/ShowroomContext';
import { getShowroomContacts } from '../utils/contact';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { showroom } = useShowroom();
  const navigate = useNavigate();
  const contacts = getShowroomContacts(showroom);

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Brands', to: '/brands' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-40 glass-nav border-b border-slate-200/90 shadow-sm">
      {/* Top Dealership Utility Bar */}
      <div className="bg-navy-950 text-slate-200 text-xs py-1 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-bold tracking-wide text-eco-400">
              {showroom.subtitle || 'Sales | Service | Spares'}
            </span>
            <span className="hidden md:inline-flex items-center gap-1 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-electric-400" />
              South Raja Street, Chennimalai – 638051
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={contacts.telPrimary}
              className="inline-flex items-center gap-1 hover:text-eco-400 transition-colors font-semibold"
            >
              <Phone className="w-3 h-3 text-eco-400" />
              {contacts.phonePrimary}
            </a>
            <a
              href={contacts.telSecondary}
              className="hidden sm:inline-flex items-center gap-1 hover:text-electric-400 transition-colors font-semibold"
            >
              <Phone className="w-3 h-3 text-electric-400" />
              {contacts.phoneSecondary}
            </a>
            <a
              href={`mailto:${contacts.email}`}
              className="hidden lg:inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <Mail className="w-3 h-3 text-electric-400" />
              {contacts.email}
            </a>
            <span className="hidden xl:inline italic text-slate-400">
              &ldquo;{showroom.tagline || 'Ride Smart... Live Better...'}&rdquo;
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-2">
          {/* Showroom Logo & Brand */}
          <Link
            to="/"
            className="flex items-center gap-3 group"
            onClick={() => setMobileOpen(false)}
          >
            <img
              src="/logo.svg"
              alt="NEW INDIA MOTORS Electric Scooter Logo"
              className="w-11 h-11 rounded-xl shadow-md group-hover:scale-105 transition-transform object-contain"
            />
            <div>
              <div className="font-display font-extrabold text-base sm:text-xl tracking-tight text-navy-950 leading-none">
                {showroom.showroomName || 'NEW INDIA MOTORS'}
              </div>
              <div className="text-[10px] sm:text-[11px] font-bold text-electric-600 tracking-wider uppercase mt-1 truncate">
                <span className="sm:hidden">Chennimalai • EV Showroom</span>
                <span className="hidden sm:inline">Multi-Brand EV Showroom • Chennimalai</span>
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Pills */}
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-navy-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('/brands');
              }}
              className="ml-2 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-eco-600 to-electric-600 hover:from-eco-500 hover:to-electric-500 text-white text-sm font-bold px-5 py-2.5 shadow-md shadow-electric-600/20 hover:-translate-y-0.5 transition-all"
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
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                      isActive
                        ? 'bg-navy-900 text-white'
                        : 'text-slate-800 hover:bg-slate-100 hover:text-electric-600'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate('/brands');
                }}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-eco-600 to-electric-600 text-white text-base font-bold px-5 py-3 shadow-sm"
              >
                Explore Scooters
                <ChevronRight className="w-4 h-4" />
              </button>

              <div className="pt-3 mt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                <a
                  href={contacts.telPrimary}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 text-navy-900 font-semibold py-2.5"
                >
                  <Phone className="w-3.5 h-3.5 text-eco-600" />
                  {contacts.phonePrimary}
                </a>
                <a
                  href={contacts.telSecondary}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 text-navy-900 font-semibold py-2.5"
                >
                  <Phone className="w-3.5 h-3.5 text-electric-600" />
                  {contacts.phoneSecondary}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
