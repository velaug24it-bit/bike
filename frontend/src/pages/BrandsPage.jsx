import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BatteryCharging,
  Battery,
  Gauge,
  Clock,
  RefreshCw,
  RotateCw,
} from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { resolveMediaUrl } from '../services/api';
import { CardSkeleton } from '../components/Skeletons';
import BackButton from '../components/BackButton';
import Quick360Modal from '../components/Quick360Modal';

export default function BrandsPage() {
  const { brands, products, loading, error, refreshShowroom } = useShowroom();
  const [quick360Item, setQuick360Item] = useState(null);

  const displaySlots = brands.slice(0, 6);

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

    if (franklinList[0]) picks.push(franklinList[0]);
    if (franklinList[4]) picks.push(franklinList[4]);
    if (warivoList[0]) picks.push(warivoList[0]);
    if (warivoList[2]) picks.push(warivoList[2]);
    if (warivoList[7]) picks.push(warivoList[7]);
    if (bgaussList[3]) picks.push(bgaussList[3]);

    for (const p of products) {
      if (picks.length >= 6) break;
      if (!picks.some((existing) => existing._id === p._id)) {
        picks.push(p);
      }
    }
    return picks.slice(0, 6);
  }, [products]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Brands Page Header */}
      <section className="bg-gradient-to-b from-electric-50/50 via-white to-white border-b border-slate-200/80 py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <BackButton fallbackTo="/" label="Back to Home" />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-eco-600 mb-1.5">
                <BatteryCharging className="w-4 h-4" />
                Authorized Multi-Brand EV Showroom
              </span>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-navy-900 uppercase tracking-tight">
                EXPLORE OUR ELECTRIC SCOOTER BRANDS
              </h1>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Select a brand below to browse available scooter models, battery options, and claimed
              riding ranges.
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
                      <h2 className="font-display text-lg font-bold text-navy-900">
                        Upcoming EV Brand Slot
                      </h2>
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
                    <div className="relative h-52 sm:h-56 bg-slate-100 overflow-hidden">
                      <Link to={`/brands/${brand.slug}`} className="block w-full h-full">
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
                      </Link>

                      <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
                        <span className="rounded-full bg-navy-900/90 text-white text-xs font-semibold px-3 py-1 shadow-sm">
                          {brand.modelCount || 0}{' '}
                          {(brand.modelCount || 0) === 1 ? 'Model' : 'Models'}
                        </span>
                      </div>

                      {cardImage && (
                        <button
                          type="button"
                          onClick={() => {
                            const brandProd = products.find(
                              (p) => (p.brandId?._id || p.brandId) === brand._id
                            );
                            setQuick360Item({
                              brandName: brand.name,
                              title: `${brand.name} Showcase`,
                              images: [brand.image],
                              images360: brandProd?.images360 || [brand.image],
                              detailsLink: `/brands/${brand.slug}`,
                            });
                          }}
                          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 hover:bg-navy-900 hover:text-white text-navy-900 text-[11px] font-bold px-3 py-1.5 shadow border border-slate-200 transition-colors"
                        >
                          <RotateCw className="w-3.5 h-3.5 text-electric-600" />
                          360°
                        </button>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-center gap-2.5 mb-1.5">
                        {brand.logo ? (
                          <img
                            src={resolveMediaUrl(brand.logo)}
                            alt={`${brand.name} logo`}
                            className="h-7 w-auto object-contain"
                          />
                        ) : null}
                        <h2 className="font-display text-xl font-extrabold text-navy-900">
                          {brand.name}
                        </h2>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed flex-1">
                        {brand.description || brand.tagline}
                      </p>

                      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-eco-700 bg-eco-50 px-2.5 py-1 rounded-lg">
                          Electric Scooters
                        </span>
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
                    <h2 className="font-display text-xl font-bold text-navy-900">{brand.name}</h2>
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

      {/* Popular Electric Scooters on Brands Page */}
      <section id="popular" className="py-12 sm:py-14 bg-slate-50">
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
                    <div className="relative h-48 bg-slate-100 overflow-hidden">
                      <Link
                        to={`/products/${prod.slug || prod._id}`}
                        className="block w-full h-full"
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
                      </Link>
                      <span className="absolute top-3 left-3 rounded-full bg-white/95 backdrop-blur-sm text-navy-900 text-[11px] font-bold px-3 py-1 shadow-sm border border-slate-200/80 pointer-events-none">
                        {brand.name || 'Electric Scooter'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuick360Item({
                            brandName: brand.name,
                            title: prod.modelName,
                            images:
                              prod.images?.length > 0
                                ? prod.images
                                : brand.image
                                ? [brand.image]
                                : [],
                            images360: prod.images360 || [],
                            detailsLink: `/products/${prod.slug || prod._id}`,
                          })
                        }
                        className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-navy-900/90 hover:bg-electric-600 text-white text-[11px] font-bold px-2.5 py-1 shadow transition-colors"
                      >
                        <RotateCw className="w-3 h-3 text-eco-400" />
                        360°
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-display text-lg font-bold text-navy-900">
                        {prod.modelName}
                      </h3>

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

      <Quick360Modal
        isOpen={Boolean(quick360Item)}
        onClose={() => setQuick360Item(null)}
        item={quick360Item}
      />
    </div>
  );
}
