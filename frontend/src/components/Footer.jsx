import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  MapPin,
  Phone,
  MessageCircle,
  ExternalLink,
  Mail,
  Zap,
  ShieldCheck,
  Lock,
  MessageSquare,
} from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';

export default function Footer({ onOpenEnquiry }) {
  const { showroom } = useShowroom();
  const navigate = useNavigate();
  const location = useLocation();

  const cleanPhone = (val) => (val || '').replace(/[^+\d]/g, '');
  const cleanWa = (val) => (val || '').replace(/[^\d]/g, '');

  const primaryTel = cleanPhone(showroom.phonePrimary);
  const secondaryTel = cleanPhone(showroom.phoneSecondary);
  const waDigits = cleanWa(showroom.whatsappNumber);

  const handleNavSection = (id) => {
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const mapsUrl =
    showroom.googleMapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=New+India+Motors+South+Raja+Street+Chennimalai+638051+Tamil+Nadu+India';

  return (
    <footer id="contact" className="bg-navy-950 text-slate-300 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* 1. Showroom Identity & Address */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl bg-electric-600/20 border border-electric-500/30 flex items-center justify-center">
                <Zap className="w-5 h-5 text-eco-400" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-white leading-tight">
                  {showroom.showroomName || 'NEW INDIA MOTORS'}
                </h3>
                <p className="text-xs text-electric-400 font-semibold">
                  {showroom.subtitle || 'Sales | Service | Spares'}
                </p>
              </div>
            </div>
            <p className="text-xs italic text-slate-400 mb-4">
              &ldquo;{showroom.tagline || 'Ride Smart... Live Better...'}&rdquo;
            </p>
            <div className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
              <MapPin className="w-4 h-4 text-eco-400 shrink-0 mt-1" />
              <p>
                {showroom.address ||
                  'South Raja Street, Chennimalai – 638051, Erode District, Tamil Nadu, India.'}
              </p>
            </div>
            {showroom.businessHours && (
              <p className="mt-3 text-xs text-slate-400">Hours: {showroom.businessHours}</p>
            )}
          </div>

          {/* 2. Verified Contact Actions (Call Now, WhatsApp, Email) */}
          <div>
            <h4 className="font-display font-bold text-white text-base mb-4">Contact Showroom</h4>
            <div className="space-y-2.5 text-sm">
              {primaryTel ? (
                <a
                  href={`tel:${primaryTel}`}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-electric-600 hover:bg-electric-500 text-white font-semibold px-4 py-2.5 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  Call Now ({showroom.phonePrimary})
                </a>
              ) : null}

              {secondaryTel ? (
                <a
                  href={`tel:${secondaryTel}`}
                  className="flex items-center gap-2.5 text-slate-200 hover:text-electric-400 transition-colors pt-1"
                >
                  <Phone className="w-4 h-4 text-electric-400 shrink-0" />
                  <span>Alt: {showroom.phoneSecondary}</span>
                </a>
              ) : null}

              {waDigits ? (
                <a
                  href={`https://wa.me/${waDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-eco-600 hover:bg-eco-500 text-white font-semibold px-4 py-2.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Showroom
                </a>
              ) : null}

              {showroom.email ? (
                <a
                  href={`mailto:${showroom.email}`}
                  className="flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors pt-1"
                >
                  <Mail className="w-4 h-4 text-electric-400 shrink-0" />
                  <span>{showroom.email}</span>
                </a>
              ) : null}

              {!primaryTel && !secondaryTel && !waDigits && (
                <p className="text-xs text-slate-400 leading-relaxed">
                  Verified showroom phone & WhatsApp numbers can be updated in the Admin Panel.
                </p>
              )}

              <button
                type="button"
                onClick={() => onOpenEnquiry && onOpenEnquiry()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-semibold px-4 py-2.5 transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-eco-400" />
                Send Showroom Enquiry
              </button>
            </div>
          </div>

          {/* 3. Google Maps Location */}
          <div>
            <h4 className="font-display font-bold text-white text-base mb-4">
              Google Maps Location
            </h4>
            <div className="rounded-2xl bg-navy-900 border border-navy-800 p-3.5 space-y-3">
              <div>
                <p className="font-semibold text-white text-sm">
                  {showroom.showroomName || 'NEW INDIA MOTORS'}
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  {showroom.shortAddress ||
                    'South Raja Street, Chennimalai, Erode, Tamil Nadu – 638051.'}
                </p>
              </div>
              {showroom.googleMapsEmbedUrl && (
                <div className="overflow-hidden rounded-xl border border-navy-700 h-28 bg-navy-800">
                  <iframe
                    title="New India Motors Chennimalai Map"
                    src={showroom.googleMapsEmbedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-eco-600 hover:bg-eco-500 text-white text-xs font-semibold px-3 py-2.5 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                View Location on Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* 4. Quick Links */}
          <div>
            <h4 className="font-display font-bold text-white text-base mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="hover:text-white transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavSection('brands')}
                  className="hover:text-white transition-colors"
                >
                  All Brands
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavSection('popular')}
                  className="hover:text-white transition-colors"
                >
                  Popular Electric Scooters
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavSection('about')}
                  className="hover:text-white transition-colors"
                >
                  About Us
                </button>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-navy-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-eco-400" />
            <span>
              &copy; {new Date().getFullYear()} {showroom.showroomName || 'NEW INDIA MOTORS'},
              Chennimalai. All rights reserved.
            </span>
          </div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-electric-400 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            Admin Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
