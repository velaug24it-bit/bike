import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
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
    <main className="bg-navy-950">
      {/* Full-Viewport Showroom Front Showcase — Real Storefront Photo Unobstructed */}
      <section className="relative min-h-[calc(100vh-100px)] flex flex-col justify-end overflow-hidden text-white">
        {/* Real Showroom Front Image */}
        <img
          src="/images/showroom-front.jpg"
          alt="NEW INDIA MOTORS Multi-Brand EV Bike Showroom, Chennimalai"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Subtle bottom-only vignette so the top signboard and glass scooter display stay crystal clear */}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/35 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-navy-950/35 to-transparent pointer-events-none" />

        {/* Bottom-Anchored Frosted Glass Showroom Dock */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8 pt-44 sm:pt-56">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="rounded-3xl bg-navy-950/80 backdrop-blur-xl border border-white/20 shadow-[0_24px_70px_rgba(4,10,23,0.7)] overflow-hidden"
          >
            {/* Fresh Showroom Green + Electric Blue Top Accent Bar */}
            <div className="h-1 w-full bg-gradient-to-r from-eco-500 via-electric-400 to-eco-500" />

            <div className="p-5 sm:p-7 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {/* Left: Showroom Identity & Headline */}
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-eco-500/20 border border-eco-400/40 px-3 py-1 text-[11px] sm:text-xs font-bold text-eco-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    {showroom.subtitle || 'Sales | Service | Spares'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] sm:text-xs font-medium text-slate-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-electric-400" />
                    Franklin Power+ • Warivo • BGAUSS
                  </span>
                </div>

                <h1 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-white leading-[1.12]">
                  Discover Your Next{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-eco-400 via-electric-400 to-eco-300">
                    Electric Ride
                  </span>
                </h1>

                {/* Quick Clickable Contact & Location Strip */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <a
                    href={contacts.telPrimary}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1.5 font-semibold text-white transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-eco-400" />
                    {contacts.phonePrimary}
                  </a>
                  <a
                    href={contacts.telSecondary}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1.5 font-semibold text-white transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-electric-400" />
                    {contacts.phoneSecondary}
                  </a>
                  <a
                    href={`mailto:${contacts.email}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1.5 font-semibold text-slate-100 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-electric-400" />
                    {contacts.email}
                  </a>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1.5 font-semibold text-eco-300 transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Chennimalai (Google Maps)
                  </a>
                </div>
              </div>

              {/* Right: Action Buttons */}
              <div className="flex flex-wrap sm:flex-nowrap lg:flex-col xl:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <Link
                  to="/brands"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-eco-500 to-electric-500 hover:from-eco-400 hover:to-electric-400 text-navy-950 font-extrabold text-sm sm:text-base px-6 py-3.5 shadow-lg shadow-eco-500/25 hover:-translate-y-0.5 transition-all"
                >
                  Explore Brands
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-eco-600/90 hover:bg-eco-500 border border-eco-400/40 text-white font-semibold text-sm px-5 py-3.5 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>

                <button
                  type="button"
                  onClick={() => onOpenEnquiry && onOpenEnquiry()}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm px-5 py-3.5 transition-all"
                >
                  Enquire
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
