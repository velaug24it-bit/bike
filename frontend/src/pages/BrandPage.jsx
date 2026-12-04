import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Battery,
  Gauge,
  ShieldCheck,
  Search,
  SlidersHorizontal,
  Info,
  MessageSquare,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { api, getErrorMessage, resolveMediaUrl } from '../services/api';
import { CardSkeleton } from '../components/Skeletons';
import BackButton from '../components/BackButton';

export default function BrandPage({ onOpenEnquiry }) {
  const { brandSlug } = useParams();
  const [brand, setBrand] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [batteryFilter, setBatteryFilter] = useState('All');
  const [priceFilter, setPriceFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModelFilter, setSelectedModelFilter] = useState('All');

  // Selected variant index per product card (for multi-variant models like Warivo)
  const [cardVariantIdx, setCardVariantIdx] = useState({});

  useEffect(() => {
    let active = true;
    async function loadBrandCatalog() {
      setLoading(true);
      setError('');
      setBatteryFilter('All');
      setPriceFilter('All');
      setSearchQuery('');
      setSelectedModelFilter('All');
      setCardVariantIdx({});

      try {
        const res = await api.getProductsByBrand(brandSlug);
        if (!active) return;
        setBrand(res.data.brand);
        setProducts(res.data.data || []);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Unable to load brand models.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadBrandCatalog();
    return () => {
      active = false;
    };
  }, [brandSlug]);

  const batteryOptions = useMemo(() => {
    const types = new Set();
    products.forEach((p) => {
      if (p.variants?.length) {
        p.variants.forEach((v) => {
          if (v.batteryType) types.add(v.batteryType);
        });
      } else if (p.batteryType) {
        types.add(p.batteryType);
      }
    });
    return ['All', ...Array.from(types)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedModelFilter !== 'All' && p.modelName !== selectedModelFilter) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          (p.modelName || '').toLowerCase().includes(q) ||
          (p.batteryType || '').toLowerCase().includes(q) ||
          (p.batteryCapacity || '').toLowerCase().includes(q);
        if (!hit) return false;
      }

      if (batteryFilter !== 'All') {
        const bt = batteryFilter.toLowerCase();
        const matchTop = (p.batteryType || '').toLowerCase().includes(bt);
        const matchVar = (p.variants || []).some((v) =>
          (v.batteryType || '').toLowerCase().includes(bt)
        );
        if (!matchTop && !matchVar) return false;
      }

      if (priceFilter !== 'All') {
        const prices = [];
        if (typeof p.price === 'number') prices.push(p.price);
        (p.variants || []).forEach((v) => {
          if (typeof v.price === 'number') prices.push(v.price);
        });
        if (prices.length === 0) return false;

        if (priceFilter === 'under-75k' && !prices.some((val) => val < 75000)) return false;
        if (
          priceFilter === '75k-120k' &&
          !prices.some((val) => val >= 75000 && val <= 120000)
        ) {
          return false;
        }
        if (priceFilter === 'above-120k' && !prices.some((val) => val > 120000)) return false;
      }

      return true;
    });
  }, [products, selectedModelFilter, searchQuery, batteryFilter, priceFilter]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="h-44 rounded-3xl bg-slate-200 animate-pulse mb-8" />
        <CardSkeleton count={6} />
      </div>
    );
  }

  if (error || !brand) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold text-navy-900">Brand Not Available</h1>
        <p className="text-slate-600 mt-2">{error || 'This brand could not be found.'}</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy-900 text-white px-5 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    );
  }

  const bannerSrc = resolveMediaUrl(brand.bannerImage || brand.image);

  return (
    <div className="min-h-screen bg-slate-50 pb-14">
      {/* Light Premium Brand Header Banner */}
      <section className="bg-gradient-to-br from-white via-slate-50 to-electric-50/70 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <BackButton fallbackTo="/brands" label="Back" />
            <Link
              to="/brands"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-electric-700 hover:text-navy-900 font-semibold transition-colors"
            >
              All Brands
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3 mb-2.5">
                {brand.logo && (
                  <img
                    src={resolveMediaUrl(brand.logo)}
                    alt={`${brand.name} logo`}
                    className="h-9 w-auto object-contain"
                  />
                )}
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-eco-50 text-eco-700 border border-eco-200">
                  {products.length} {products.length === 1 ? 'Model' : 'Models'} Available
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-navy-900">
                {brand.name}
              </h1>
              {brand.tagline && (
                <p className="text-electric-700 font-semibold mt-1.5 text-base">{brand.tagline}</p>
              )}
              <p className="mt-2.5 text-slate-600 text-sm sm:text-base max-w-2xl leading-relaxed">
                {brand.description}
              </p>
            </div>

            {bannerSrc && (
              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-soft h-52 sm:h-60">
                  <img
                    src={bannerSrc}
                    alt={`${brand.name} showcase`}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
        {/* Brand Warranty & Separate Additional Charges (e.g. Warivo) */}
        {(brand.warrantyInfo?.length > 0 || brand.additionalCharges?.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {brand.warrantyInfo?.length > 0 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-soft">
                <div className="flex items-center gap-2 text-navy-900 font-display font-bold text-base sm:text-lg mb-3">
                  <ShieldCheck className="w-5 h-5 text-eco-600" />
                  {brand.name} Warranty Coverage
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {brand.warrantyInfo.map((w) => (
                    <div
                      key={w.component}
                      className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2"
                    >
                      <div className="text-[11px] text-slate-500 font-medium">{w.component}</div>
                      <div className="text-sm font-bold text-navy-900 mt-0.5">{w.duration}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {brand.additionalCharges?.length > 0 && (
              <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-5 shadow-soft">
                <div className="flex items-center gap-2 text-navy-900 font-display font-bold text-base sm:text-lg mb-1.5">
                  <Info className="w-5 h-5 text-amber-600" />
                  Additional Fitting Charges (Shown Separately)
                </div>
                <p className="text-xs text-slate-600 mb-3">
                  Listed scooter prices below exclude fitting charges. Applicable charges are billed
                  separately:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {brand.additionalCharges.map((ch) => (
                    <div
                      key={ch.label}
                      className="rounded-xl bg-white border border-amber-200 px-3.5 py-2.5 flex items-center justify-between"
                    >
                      <span className="text-sm font-semibold text-navy-900">{ch.label}</span>
                      <span className="text-base font-extrabold text-navy-900">
                        ₹{Number(ch.amount).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Filter Bar */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-bold text-navy-900 mb-3">
            <SlidersHorizontal className="w-4 h-4 text-electric-600" />
            Filter {brand.name} Models
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search model or spec..."
                className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
              />
            </div>

            <select
              value={selectedModelFilter}
              onChange={(e) => setSelectedModelFilter(e.target.value)}
              aria-label="Filter by model"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-electric-600 focus:outline-none"
            >
              <option value="All">All Models ({products.length})</option>
              {products.map((p) => (
                <option key={p._id} value={p.modelName}>
                  {p.modelName}
                </option>
              ))}
            </select>

            <select
              value={batteryFilter}
              onChange={(e) => setBatteryFilter(e.target.value)}
              aria-label="Filter by battery type"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-electric-600 focus:outline-none"
            >
              {batteryOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'All' ? 'All Battery Types' : opt}
                </option>
              ))}
            </select>

            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              aria-label="Filter by price range"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-electric-600 focus:outline-none"
            >
              <option value="All">All Price Ranges</option>
              <option value="under-75k">Under ₹75,000</option>
              <option value="75k-120k">₹75,000 – ₹1,20,000</option>
              <option value="above-120k">Above ₹1,20,000</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center">
            <p className="font-display font-bold text-lg text-navy-900">
              No scooter models match your selected filters
            </p>
            <button
              type="button"
              onClick={() => {
                setBatteryFilter('All');
                setPriceFilter('All');
                setSearchQuery('');
                setSelectedModelFilter('All');
              }}
              className="mt-4 rounded-xl bg-navy-900 text-white text-sm font-semibold px-5 py-2.5"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const hasVariants = product.variants && product.variants.length > 0;
              const activeIdx = cardVariantIdx[product._id] ?? 0;
              const activeVariant = hasVariants ? product.variants[activeIdx] : null;

              const displayPrice = activeVariant
                ? activeVariant.priceDisplay
                : product.priceDisplay || 'Contact for Price';
              const displayBatteryType = activeVariant
                ? activeVariant.batteryType
                : product.batteryType;
              const displayCapacity = activeVariant
                ? activeVariant.batteryCapacity
                : product.batteryCapacity;
              const displayMileage = activeVariant ? activeVariant.mileage : product.mileage;
              const imgUrl = resolveMediaUrl(product.images?.[0] || brand.image);

              return (
                <div
                  key={product._id}
                  className="group rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-soft hover:shadow-card hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  <Link
                    to={`/products/${product.slug || product._id}`}
                    className="relative h-56 bg-slate-100 overflow-hidden block"
                  >
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={product.modelName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                        <Battery className="w-10 h-10 mb-2 opacity-40" />
                        <span className="text-xs">Image Configurable in Admin</span>
                      </div>
                    )}
                    {product.isRtoRequired && (
                      <span className="absolute top-3 right-3 rounded-full bg-navy-900/90 text-white text-[11px] font-bold px-2.5 py-1">
                        RTO Model
                      </span>
                    )}
                    {brand.slug === 'bgauss' && (
                      <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-white/90 text-[10px] font-semibold text-slate-600 px-2 py-0.5 border border-slate-200">
                        Showroom preview • Configurable in Admin
                      </span>
                    )}
                  </Link>

                  <div className="p-5 flex-1 flex flex-col">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-electric-600">
                        {brand.name}
                      </div>
                      <h3 className="font-display text-xl font-bold text-navy-900 mt-0.5">
                        {product.modelName}
                      </h3>
                    </div>

                    <div className="mt-2.5">
                      <span
                        className={`font-display text-2xl font-extrabold ${
                          displayPrice === 'Contact for Price'
                            ? 'text-electric-700 text-lg'
                            : 'text-navy-900'
                        }`}
                      >
                        {displayPrice}
                      </span>
                      {hasVariants && (
                        <span className="block text-[11px] text-slate-500 mt-0.5">
                          Excl. fitting charges • {activeVariant?.label}
                        </span>
                      )}
                    </div>

                    {hasVariants && (
                      <div className="mt-3.5">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                          Battery Configuration
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {product.variants.map((v, idx) => (
                            <button
                              key={v._id || v.label}
                              type="button"
                              onClick={() =>
                                setCardVariantIdx((prev) => ({ ...prev, [product._id]: idx }))
                              }
                              className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors ${
                                activeIdx === idx
                                  ? 'bg-navy-900 text-white border-navy-900'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-electric-500'
                              }`}
                            >
                              {v.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-1.5 text-sm flex-1">
                      {displayBatteryType && (
                        <div className="flex items-center justify-between text-slate-600">
                          <span className="inline-flex items-center gap-1.5">
                            <Battery className="w-4 h-4 text-electric-600" />
                            Battery
                          </span>
                          <span className="font-semibold text-navy-900">
                            {displayBatteryType}
                            {displayCapacity ? ` (${displayCapacity})` : ''}
                          </span>
                        </div>
                      )}
                      {product.motorPower && (
                        <div className="flex items-center justify-between text-slate-600">
                          <span>Motor Power</span>
                          <span className="font-semibold text-navy-900">{product.motorPower}</span>
                        </div>
                      )}
                      {displayMileage && (
                        <div className="flex items-center justify-between text-slate-600">
                          <span className="inline-flex items-center gap-1.5">
                            <Gauge className="w-4 h-4 text-eco-600" />
                            Riding Range
                          </span>
                          <span className="font-semibold text-eco-700">{displayMileage}</span>
                        </div>
                      )}
                      {!displayBatteryType && !displayMileage && !product.motorPower && (
                        <p className="text-xs text-slate-500 italic">
                          Verified specifications &amp; showroom pricing available on enquiry.
                        </p>
                      )}
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2.5">
                      <Link
                        to={`/products/${product.slug || product._id}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-900 hover:bg-electric-600 text-white text-xs sm:text-sm font-semibold px-3 py-2.5 transition-colors"
                      >
                        View Details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenEnquiry &&
                          onOpenEnquiry({
                            brandId: brand._id,
                            productId: product._id,
                            productName: `${brand.name} ${product.modelName}`,
                            selectedVariant: activeVariant ? activeVariant.label : '',
                          })
                        }
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 hover:border-navy-900 text-navy-900 text-xs sm:text-sm font-semibold px-3 py-2.5 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-eco-600" />
                        Enquire Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
