import { Link } from 'react-router-dom';
import { ArrowRight, Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { formatWaHref, getShowroomContacts } from '../utils/contact';

export default function HomePage({ onOpenEnquiry }) {
  const { showroom } = useShowroom();
  const contacts = getShowroomContacts(showroom);

  const mapsUrl =
    showroom.googleMapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=New+India+Motors+South+Raja+Street+Chennimalai+638051+Tamil+Nadu+India';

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

      {/* Mobile Portrait: Full Uncropped Showroom Photo + Thumb-Friendly Action Area Fitting 100dvh */}
      <section className="sm:hidden flex-1 min-h-0 flex flex-col justify-between bg-navy-950 overflow-hidden">
        <div className="w-full bg-navy-950 shrink-0">
          <img
            src="/images/showroom-front.jpg"
            alt="NEW INDIA MOTORS Multi-Brand EV Bike Showroom, Chennimalai"
            className="block w-full h-auto"
          />
        </div>

        <div className="flex-1 min-h-0 flex flex-col justify-center px-4 py-3 pb-16 space-y-3 bg-gradient-to-b from-navy-900/90 to-navy-950 border-t border-white/10">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-eco-400">
              {showroom.subtitle || 'Sales | Service | Spares'}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-white mt-0.5 leading-tight">
              Discover Your Next{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-eco-400 to-electric-400">
                Electric Ride
              </span>
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to="/brands"
              className="col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-eco-500 to-electric-500 text-navy-950 font-extrabold text-sm py-3 shadow-md"
            >
              Explore Brands
              <ArrowRight className="w-4 h-4" />
            </Link>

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

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-300 pt-1">
            <a href={contacts.telPrimary} className="inline-flex items-center gap-1 font-semibold text-white">
              <Phone className="w-3 h-3 text-eco-400" />
              {contacts.phonePrimary}
            </a>
            <a href={contacts.telSecondary} className="inline-flex items-center gap-1 font-semibold text-white">
              <Phone className="w-3 h-3 text-electric-400" />
              {contacts.phoneSecondary}
            </a>
            <a href={`mailto:${contacts.email}`} className="inline-flex items-center gap-1">
              <Mail className="w-3 h-3 text-electric-400" />
              {contacts.email}
            </a>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-eco-300 font-semibold"
            >
              <MapPin className="w-3 h-3" />
              Google Maps
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
