import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, PhoneCall, MapPin, ShieldCheck, BatteryCharging } from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';

export default function HomePage({ onOpenEnquiry }) {
  const { showroom } = useShowroom();

  return (
    <main className="bg-navy-950">
      {/* Full-Viewport Showroom Home Screen with Shop Image in Background */}
      <section className="relative min-h-[calc(100vh-88px)] flex items-center overflow-hidden text-white">
        {/* Background Shop Image */}
        <img
          src="/images/hero-ev-showroom.jpg"
          alt="New India Motors Electric Scooter Showroom"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Balanced gradient scrim so left text is crisp while the showroom & scooter remain clearly visible */}
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/92 via-navy-900/70 to-navy-950/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-navy-950/20" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-2xl space-y-5"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs sm:text-sm font-semibold text-electric-400">
              <MapPin className="w-4 h-4 text-eco-400" />
              <span>
                {showroom.showroomName || 'NEW INDIA MOTORS'} • Chennimalai, Tamil Nadu
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
              Discover Your Next{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-400 to-eco-400">
                Electric Ride
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              Explore the latest electric scooters with smart technology, performance and affordable
              pricing at Chennimalai&apos;s trusted EV dealership.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/brands"
                className="inline-flex items-center gap-2 rounded-xl bg-electric-600 hover:bg-electric-500 text-white text-sm sm:text-base font-semibold px-7 py-3.5 shadow-lg shadow-electric-600/30 hover:-translate-y-0.5 transition-all"
              >
                Explore Brands
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => onOpenEnquiry && onOpenEnquiry()}
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-sm sm:text-base font-semibold px-6 py-3.5 backdrop-blur-md transition-all"
              >
                <PhoneCall className="w-4 h-4 text-eco-400" />
                Contact Showroom
              </button>
            </div>

            <div className="pt-6 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/15 text-xs sm:text-sm text-slate-200">
              <span className="inline-flex items-center gap-2 font-semibold">
                <ShieldCheck className="w-4 h-4 text-eco-400" />
                {showroom.subtitle || 'Sales | Service | Spares'}
              </span>
              <span className="inline-flex items-center gap-2 font-semibold">
                <BatteryCharging className="w-4 h-4 text-electric-400" />
                Franklin Power+ • Warivo • BGAUSS
              </span>
              <a
                href={
                  showroom.googleMapsUrl ||
                  'https://www.google.com/maps/search/?api=1&query=New+India+Motors+South+Raja+Street+Chennimalai+638051+Tamil+Nadu+India'
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-eco-400 hover:text-eco-300 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                South Raja Street, Chennimalai (Google Maps)
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
