import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Phone,
  MessageCircle,
  Mail,
  MapPin,
} from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { formatWaHref, getShowroomContacts } from '../utils/contact';

export default function HomePage({ onOpenEnquiry }) {
  const { showroom } = useShowroom();
  const contacts = getShowroomContacts(showroom);

  const waHref = formatWaHref(
    contacts.waPrimaryRaw,
    'Hello NEW INDIA MOTORS, I would like to enquire about electric scooters.'
  );

  const mapsUrl =
    showroom.googleMapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=New+India+Motors+South+Raja+Street+Chennimalai+638051+Tamil+Nadu+India';

  return (
    <main className="bg-navy-950 min-h-[calc(100vh-96px)] flex flex-col justify-between text-white">
      {/* Unobstructed Full Showroom Front Photograph — Zero Overlays Covering Bikes */}
      <section className="flex-1 flex items-center justify-center bg-navy-950 px-0 sm:px-4 pt-2 sm:pt-4">
        <div className="w-full max-w-7xl mx-auto">
          <img
            src="/images/showroom-front.jpg"
            alt="NEW INDIA MOTORS Multi-Brand EV Bike Showroom, Chennimalai"
            className="w-full h-auto max-h-[calc(100vh-205px)] object-contain mx-auto sm:rounded-2xl shadow-2xl"
          />
        </div>
      </section>

      {/* Slim Action Bar Placed BELOW the Image (Never Overlapping the Showroom) */}
      <section className="border-t border-white/10 bg-navy-950/95 backdrop-blur-md">
        <div className="h-0.5 w-full bg-gradient-to-r from-eco-500 via-electric-400 to-eco-500" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:pr-44 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Discover Your Next{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-eco-400 to-electric-400">
                Electric Ride
              </span>
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-200">
              <a
                href={contacts.telPrimary}
                className="inline-flex items-center gap-1.5 hover:text-eco-400 font-semibold transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-eco-400" />
                {contacts.phonePrimary}
              </a>
              <a
                href={contacts.telSecondary}
                className="inline-flex items-center gap-1.5 hover:text-electric-400 font-semibold transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-electric-400" />
                {contacts.phoneSecondary}
              </a>
              <a
                href={`mailto:${contacts.email}`}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-electric-400" />
                {contacts.email}
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-eco-300 hover:text-eco-200 font-semibold transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                Chennimalai (Google Maps)
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/brands"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-eco-500 to-electric-500 hover:from-eco-400 hover:to-electric-400 text-navy-950 font-extrabold text-sm px-5 py-2.5 shadow-lg shadow-eco-500/20 transition-all"
            >
              Explore Brands
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-eco-600 hover:bg-eco-500 text-white font-semibold text-sm px-4 py-2.5 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>

            <button
              type="button"
              onClick={() => onOpenEnquiry && onOpenEnquiry()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm px-4 py-2.5 transition-colors"
            >
              Enquire
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
