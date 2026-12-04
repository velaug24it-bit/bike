import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BatteryCharging,
  ShieldCheck,
  Wrench,
  Headphones,
  Store,
  PhoneCall,
  Gauge,
  Battery,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { resolveMediaUrl } from '../services/api';
import { CardSkeleton } from '../components/Skeletons';

export default function HomePage({ onOpenEnquiry }) {
  const { showroom, brands, products, loading, error, refreshShowroom } = useShowroom();

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const displaySlots = brands.slice(0, 6);

  // Pick a balanced set of up to 6 popular scooters across the configured brands from MongoDB
  const popularScooters = useMemo(() => {
    if (!products || products.length === 0) return [];
    const byBrand = new Map();
    for (const prod of products) {
      const bSlug = prod.brandId?.slug || 'other';
      if (!byBrand.has(bSlug)) byBrand.set(bSlug, []);
      byBrand.get(bSlug).push(prod);
    }

    const picks = [];
    const franklinList = byBrand.get('franklin') || [];
    const warivoList = byBrand.get('warivo') || [];
    const bgaussList = byBrand.get('bgauss') || [];

    if (franklinList[0]) picks.push(franklinList[0]); // ₹45,000 Lead Acid
    if (franklinList[4]) picks.push(franklinList[4]); // ₹85,000 Lithium 60V 45Ah
    if (warivoList[0]) picks.push(warivoList[0]); // Edge
    if (warivoList[2]) picks.push(warivoList[2]); // Nova X Sports
    if (warivoList[7]) picks.push(warivoList[7]); // CRX (RTO)
    if (bgaussList[3]) picks.push(bgaussList[3]); // BGAUSS C12 Max 3.0

    // Fallback fill up to 6 if catalog was edited in Admin
    for (const p of products) {
      if (picks.length >= 6) break;
      if (!picks.some((existing) => existing._id === p._id)) {
        picks.push(p);
      }
    }
    return picks.slice(0, 6);
  }, [products]);

  return (
    <main className="bg-slate-50">
      {/* 1. COMPACT LIGHT-THEME ELECTRIC MOBILITY HERO */}
      <section className="bg-gradient-to-br from-white via-slate-50 to-electric-50/70 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 space-y-4"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-electric-50 border border-electric-200 px-3.5 py-1 text-xs font-bold text-electric-700">
                <span className="w-2 h-2 rounded-full bg-eco-500" />
                {showroom.showroomName || 'NEW INDIA MOTORS'} • Chennimalai
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-navy-900 leading-[1.1]">
                Discover Your Next{' '}
                <span className="text-electric-600">Electric Ride</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Explore the latest electric scooters with smart technology, performance and
                affordable pricing.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection('brands')}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-electric-600 text-white text-sm font-semibold px-6 py-3 shadow-sm hover:shadow-md transition-all"
                >
                  Explore Scooters
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenEnquiry && onOpenEnquiry()}
                  className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-navy-900 text-sm font-semibold px-5 py-3 transition-all"
                >
                  <PhoneCall className="w-4 h-4 text-eco-600" />
                  Contact Showroom
                </button>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-eco-600" />
                  Verified Showroom Pricing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BatteryCharging className="w-4 h-4 text-electric-600" />
                  Lead Acid, Graphene &amp; Lithium
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-card">
                <img
                  src="/images/hero-light-showroom.jpg"
                  alt="Electric scooter at New India Motors showroom in Chennimalai"
                  className="w-full h-64 sm:h-80 lg:h-[340px] object-cover object-center"
                />
                <div className="absolute bottom-3 left-3 right-3 sm:left-4 sm:right-auto bg-white/95 backdrop-blur-sm border border-slate-200/90 rounded-2xl px-4 py-2.5 shadow-md flex items-center gap-4">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-eco-600">
                      {showroom.subtitle || 'Sales | Service | Spares'}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-navy-900">
                      Franklin Power+ • Warivo • BGAUSS
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. MAIN ATTRACTION – SIX BRAND SLOTS */}
      <section id="brands" className="py-12 sm:py-16 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-eco-600 mb-1.5">
                <BatteryCharging className="w-4 h-4" />
                Authorized Multi-Brand EV Showroom
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 uppercase tracking-tight">
                EXPLORE OUR ELECTRIC SCOOTER BRANDS
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Select a brand below to browse available scooter models, battery options, claimed
              ranges, and verified prices.
            </p>
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="text-sm font-semibold text-red-800">{error}</p>
              <button
                type="button"
                onClick={refreshShowroom}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-navy-900 text-white text-xs font-semibold px-4 py-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Loading Brands
              </button>
            </div>
          ) : loading ? (
            <CardSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displaySlots.map((brand) => {
                if (!brand.isConfigured) {
                  return (
                    <div
                      key={brand._id}
                      className="rounded-2xl bg-slate-50 border border-dashed border-slate-300 p-6 flex flex-col items-center justify-center text-center min-h-[340px]"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-electric-600 flex items-center justify-center shadow-sm mb-3">
                        <Clock className="w-6 h-6" />
                      </div>
                      <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-electric-700 bg-electric-50 border border-electric-200 px-3 py-1 rounded-full mb-2.5">
                        Coming Soon
                      </span>
                      <h3 className="font-display text-lg font-bold text-navy-900">
                        Upcoming EV Brand Slot
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-xs">
                        New electric scooter partner slot ready to be configured via the showroom
                        Admin Panel.
                      </p>
                    </div>
                  );
                }

                const cardImage = resolveMediaUrl(brand.image);

                return (
                  <div
                    key={brand._id}
                    className="group rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-soft hover:shadow-card hover:-translate-y-1 transition-all duration-300 flex flex-col"
                  >
                    <Link
                      to={`/brands/${brand.slug}`}
                      className="relative h-52 sm:h-56 bg-slate-100 overflow-hidden block"
                    >
                      {cardImage ? (
                        <img
                          src={cardImage}
                          alt={`${brand.name} electric scooter`}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                          <BatteryCharging className="w-12 h-12" />
                        </div>
                      )}

                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="rounded-full bg-navy-900/90 text-white text-xs font-semibold px-3 py-1 shadow-sm">
                          {brand.modelCount || 0}{' '}
                          {(brand.modelCount || 0) === 1 ? 'Model' : 'Models'}
                        </span>
                      </div>

                      {brand.startingPriceDisplay && (
                        <div className="absolute bottom-3 right-3">
                          <span className="rounded-xl bg-white/95 backdrop-blur-sm text-navy-900 text-xs font-extrabold px-3 py-1.5 shadow border border-slate-200/80">
                            {brand.startingPrice !== null && brand.startingPrice !== undefined
                              ? `From ${brand.startingPriceDisplay}`
                              : brand.startingPriceDisplay}
                          </span>
                        </div>
                      )}
                    </Link>

                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2.5">
                          {brand.logo ? (
                            <img
                              src={resolveMediaUrl(brand.logo)}
                              alt={`${brand.name} logo`}
                              className="h-7 w-auto object-contain"
                            />
                          ) : null}
                          <h3 className="font-display text-xl font-extrabold text-navy-900">
                            {brand.name}
                          </h3>
                        </div>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed flex-1">
                        {brand.description || brand.tagline}
                      </p>

                      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <div className="text-xs">
                          <span className="text-slate-500 block">Starting Price</span>
                          <span className="font-bold text-navy-900 text-sm">
                            {brand.startingPriceDisplay || 'Contact for Price'}
                          </span>
                        </div>
                        <Link
                          to={`/brands/${brand.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 group-hover:bg-electric-600 text-white text-sm font-semibold px-4 py-2.5 transition-colors"
                        >
                          Explore Models
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {brands.length > 6 && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {brands.slice(6).map((brand) => (
                <div
                  key={brand._id}
                  className="group rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-soft hover:shadow-card transition-all flex flex-col"
                >
                  <div className="relative h-52 bg-slate-100 overflow-hidden">
                    {brand.image ? (
                      <img
                        src={resolveMediaUrl(brand.image)}
                        alt={brand.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <BatteryCharging className="w-12 h-12" />
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-display text-xl font-bold text-navy-900">{brand.name}</h3>
                    <p className="text-sm text-slate-600 mt-1.5 flex-1">{brand.description}</p>
                    <Link
                      to={`/brands/${brand.slug}`}
                      className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-900 hover:bg-electric-600 text-white text-sm font-semibold px-4 py-2.5 transition-colors"
                    >
                      Explore Models
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. FEATURED SCOOTER SECTION – POPULAR ELECTRIC SCOOTERS */}
      <section id="popular" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-electric-600 mb-1.5">
                <Gauge className="w-4 h-4" />
                Live Showroom Catalogue
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 uppercase tracking-tight">
                POPULAR ELECTRIC SCOOTERS
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Featured scooters fetched directly from our showroom catalogue with verified battery
              and range details.
            </p>
          </div>

          {loading ? (
            <CardSkeleton count={6} />
          ) : popularScooters.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
              Scooter models are currently being updated in our showroom catalogue.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {popularScooters.map((prod) => {
                const brand = prod.brandId || {};
                const imgUrl = resolveMediaUrl(prod.images?.[0] || brand.image);
                const firstVariant = prod.variants?.[0];
                const batterySummary = firstVariant
                  ? `${prod.variants.length} configs (from ${firstVariant.label})`
                  : `${prod.batteryType || ''}${
                      prod.batteryCapacity ? ` • ${prod.batteryCapacity}` : ''
                    }`.trim();

                return (
                  <div
                    key={prod._id}
                    className="group rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-soft hover:shadow-card hover:-translate-y-1 transition-all duration-300 flex flex-col"
                  >
                    <Link
                      to={`/products/${prod.slug || prod._id}`}
                      className="relative h-48 bg-slate-100 overflow-hidden block"
                    >
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={prod.modelName}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <Battery className="w-10 h-10" />
                        </div>
                      )}
                      <span className="absolute top-3 left-3 rounded-full bg-white/95 backdrop-blur-sm text-navy-900 text-[11px] font-bold px-3 py-1 shadow-sm border border-slate-200/80">
                        {brand.name || 'Electric Scooter'}
                      </span>
                    </Link>

                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-display text-lg font-bold text-navy-900">
                        {prod.modelName}
                      </h3>

                      <div className="mt-1.5 font-display text-xl font-extrabold text-electric-700">
                        {prod.priceDisplay || 'Contact for Price'}
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-xs sm:text-sm text-slate-600 flex-1">
                        {batterySummary ? (
                          <div className="flex items-center gap-2">
                            <Battery className="w-4 h-4 text-electric-600 shrink-0" />
                            <span className="truncate font-medium text-slate-700">
                              {batterySummary}
                            </span>
                          </div>
                        ) : null}
                        {prod.mileage ? (
                          <div className="flex items-center gap-2">
                            <Gauge className="w-4 h-4 text-eco-600 shrink-0" />
                            <span className="font-medium text-eco-700">
                              Claimed Range: {prod.mileage}
                            </span>
                          </div>
                        ) : null}
                        {!batterySummary && !prod.mileage && (
                          <p className="text-xs text-slate-500 italic">
                            Specifications available on enquiry at our Chennimalai showroom.
                          </p>
                        )}
                      </div>

                      <div className="mt-4">
                        <Link
                          to={`/products/${prod.slug || prod._id}`}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-900 group-hover:bg-electric-600 text-white text-sm font-semibold px-4 py-2.5 transition-colors"
                        >
                          View Details
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. COMPACT ABOUT & WHY CHOOSE US */}
      <section id="about" className="py-10 sm:py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-eco-600">
                Why Choose NEW INDIA MOTORS
              </span>
              <h2 className="font-display text-2xl font-bold text-navy-900 mt-1">
                Trusted Electric Scooter Dealership in Chennimalai
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-xl">
              South Raja Street, Chennimalai — delivering verified electric scooters with full{' '}
              <strong className="text-navy-900">Sales | Service | Spares</strong> support.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Store,
                title: 'Multi-Brand EV Showroom',
                desc: 'Compare Franklin Power+, Warivo, and BGAUSS models under one roof.',
              },
              {
                icon: ShieldCheck,
                title: 'Transparent Pricing',
                desc: 'Verified price lists with fitting charges shown separately and clearly.',
              },
              {
                icon: Wrench,
                title: 'Sales, Service & Spares',
                desc: 'Complete maintenance and genuine spare parts support in Chennimalai.',
              },
              {
                icon: Headphones,
                title: 'Dedicated Support',
                desc: 'Personal guidance on battery selection, warranty coverage, and test rides.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-slate-50 border border-slate-200/80 p-5 flex items-start gap-3.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-electric-50 border border-electric-200 text-electric-700 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-navy-900 text-sm sm:text-base">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
