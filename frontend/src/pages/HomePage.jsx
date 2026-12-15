import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Sparkles,
  BatteryCharging,
} from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { formatWaHref, getShowroomContacts } from '../utils/contact';

export default function HomePage({ onOpenEnquiry }) {
  const { showroom, brands } = useShowroom();
  const contacts = getShowroomContacts(showroom);

  const mapsUrl =
    showroom.googleMapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=New+India+Motors+South+Raja+Street+Chennimalai+638051+Tamil+Nadu+India';

  const activeBrands = (brands || []).filter((b) => b.isConfigured).slice(0, 3);

  return (
    <main className="flex-1 min-h-0 w-full bg-navy-950 flex flex-col overflow-hidden text-white">
      {/* Desktop/Tablet: Pure Edge-to-Edge Showroom Image Filling Exact Screen Height */}
      <section className="hidden sm:flex relative flex-1 min-h-0 w-full items-center justify-center overflow-hidden bg-navy-950">
        <img
          src="/images/showroom-front.jpg"
          alt="NEW INDIA MOTORS Multi-Brand EV Bike Showroom, Chennimalai"
          className="w-full h-full object-cover object-center"
        />
      </section>

      {/* Mobile Portrait: Zero-Gap Structured Showroom Screen */}
      <section className="sm:hidden flex-1 min-h-0 flex flex-col bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 overflow-y-auto">
        {/* Full Uncropped Showroom Photo */}
        <div className="w-full bg-navy-950 shrink-0">
          <img
            src="/images/showroom-front.jpg"
            alt="NEW INDIA MOTORS Multi-Brand EV Bike Showroom, Chennimalai"
            className="block w-full h-auto"
          />
          <div className="h-1 w-full bg-gradient-to-r from-eco-500 via-electric-400 to-eco-500" />
        </div>

        {/* Structured Content Filling Remaining Screen Cleanly Without Empty Gaps */}
        <div className="flex-1 flex flex-col justify-between px-4 py-4 gap-3.5">
          <div className="space-y-3">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-eco-500/15 border border-eco-400/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-eco-300">
                <Sparkles className="w-3 h-3" />
                {showroom.subtitle || 'Sales | Service | Spares'}
              </div>
              <h1 className="font-display text-2xl font-extrabold text-white mt-1.5 leading-tight">
                Discover Your Next{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-eco-400 to-electric-400">
                  Electric Ride
                </span>
              </h1>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Explore Chennimalai&apos;s multi-brand EV scooter lineup with interactive 360°
                views and dedicated service support.
              </p>
            </div>

            {/* Quick Brand Jump Cards */}
            {activeBrands.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {activeBrands.map((b) => (
                  <Link
                    key={b._id}
                    to={`/brands/${b.slug}`}
                    className="rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 p-2.5 text-center transition-colors"
                  >
                    <BatteryCharging className="w-4 h-4 text-eco-400 mx-auto mb-1" />
                    <div className="text-[11px] font-bold text-white truncate">{b.name}</div>
                    <div className="text-[10px] text-electric-300 mt-0.5">
                      {b.modelCount || 0} Models
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Primary Thumb-Friendly Actions */}
            <div className="space-y-2">
              <Link
                to="/brands"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-eco-500 to-electric-500 text-navy-950 font-extrabold text-sm py-3 shadow-lg shadow-eco-500/20"
              >
                Explore All Brands
                <ArrowRight className="w-4 h-4" />
              </Link>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={formatWaHref(contacts.phonePrimary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-eco-600 text-white text-xs font-bold py-2.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => onOpenEnquiry && onOpenEnquiry()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-semibold py-2.5"
                >
                  Enquire Now
                </button>
              </div>
            </div>
          </div>

          {/* Anchored Bottom Contact & Maps Card */}
          <div className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-2">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <a
                href={contacts.telPrimary}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 font-semibold text-white"
              >
                <Phone className="w-3.5 h-3.5 text-eco-400" />
                {contacts.phonePrimary}
              </a>
              <a
                href={contacts.telSecondary}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 font-semibold text-white"
              >
                <Phone className="w-3.5 h-3.5 text-electric-400" />
                {contacts.phoneSecondary}
              </a>
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px] pt-0.5">
              <a
                href={`mailto:${contacts.email}`}
                className="inline-flex items-center gap-1 text-slate-200 truncate"
              >
                <Mail className="w-3.5 h-3.5 text-electric-400 shrink-0" />
                <span className="truncate">{contacts.email}</span>
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-eco-300 font-semibold shrink-0"
              >
                <MapPin className="w-3.5 h-3.5" />
                Maps
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
