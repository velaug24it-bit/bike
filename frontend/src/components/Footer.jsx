import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  MessageCircle,
  ExternalLink,
  Mail,
  Zap,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { formatWaHref, getShowroomContacts } from '../utils/contact';

export default function Footer({ onOpenEnquiry }) {
  const { showroom } = useShowroom();
  const contacts = getShowroomContacts(showroom);

  const mapsUrl =
    showroom.googleMapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=New+India+Motors+South+Raja+Street+Chennimalai+638051+Tamil+Nadu+India';

  return (
    <footer id="contact" className="bg-navy-950 text-slate-300 border-t border-navy-800">
      <div className="h-1 w-full bg-gradient-to-r from-eco-500 via-electric-500 to-eco-500" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* 1. Showroom Identity & Address */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric-600/30 to-eco-500/20 border border-electric-500/30 flex items-center justify-center">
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

          {/* 2. Verified Contact Actions (Both Numbers, WhatsApp, Email) */}
          <div>
            <h4 className="font-display font-bold text-white text-base mb-4">Contact Showroom</h4>
            <div className="space-y-2.5 text-sm">
              <a
                href={contacts.telPrimary}
                className="w-full inline-flex items-center justify-between rounded-xl bg-white/5 hover:bg-electric-600 border border-white/10 text-white font-semibold px-3.5 py-2.5 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Phone className="w-4 h-4 text-eco-400" />
                  Call Primary
                </span>
                <span>{contacts.phonePrimary}</span>
              </a>

              <a
                href={contacts.telSecondary}
                className="w-full inline-flex items-center justify-between rounded-xl bg-white/5 hover:bg-electric-600 border border-white/10 text-white font-semibold px-3.5 py-2.5 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Phone className="w-4 h-4 text-electric-400" />
                  Call Secondary
                </span>
                <span>{contacts.phoneSecondary}</span>
              </a>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={formatWaHref(contacts.phonePrimary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-eco-600 hover:bg-eco-500 text-white text-xs font-bold px-3 py-2.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp 1
                </a>
                <a
                  href={formatWaHref(contacts.phoneSecondary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-eco-600 hover:bg-eco-500 text-white text-xs font-bold px-3 py-2.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp 2
                </a>
              </div>

              <a
                href={`mailto:${contacts.email}`}
                className="flex items-center gap-2 text-xs text-slate-200 hover:text-eco-400 transition-colors pt-1"
              >
                <Mail className="w-4 h-4 text-electric-400 shrink-0" />
                <span className="truncate">{contacts.email}</span>
              </a>

              <button
                type="button"
                onClick={() => onOpenEnquiry && onOpenEnquiry()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold px-4 py-2.5 transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-eco-400" />
                Send Online Enquiry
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
                <Link to="/brands" className="hover:text-white transition-colors">
                  All Brands
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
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
          <span className="text-slate-500">
            {showroom.subtitle || 'Sales | Service | Spares'}
          </span>
        </div>
      </div>
    </footer>
  );
}
