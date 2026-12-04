import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Battery,
  Gauge,
  ShieldCheck,
  MessageCircle,
  MessageSquare,
  CheckCircle2,
  Info,
  AlertCircle,
  Zap,
} from 'lucide-react';
import { api, getErrorMessage, resolveMediaUrl } from '../services/api';
import { useShowroom } from '../context/ShowroomContext';
import { DetailSkeleton } from '../components/Skeletons';
import BackButton from '../components/BackButton';

export default function ProductDetailPage({ onOpenEnquiry }) {
  const { idOrSlug } = useParams();
  const { showroom } = useShowroom();
  const [product, setProduct] = useState(null);
  const [relatedVariants, setRelatedVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadProduct() {
      setLoading(true);
      setError('');
      setActiveImageIdx(0);
      setSelectedVariantIdx(0);

      try {
        const res = await api.getProduct(idOrSlug);
        if (!active) return;
        const prod = res.data.data;
        setProduct(prod);

        // If product has no embedded variants (e.g. Franklin Power+ separate configs), fetch sibling configs of same brand
        if (prod?.brandId?._id && (!prod.variants || prod.variants.length === 0)) {
          const sibRes = await api.getProductsByBrand(prod.brandId._id);
          if (active && Array.isArray(sibRes.data?.data)) {
            setRelatedVariants(sibRes.data.data);
          }
        } else {
          setRelatedVariants([]);
        }
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Unable to load scooter details.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProduct();
    return () => {
      active = false;
    };
  }, [idOrSlug]);

  if (loading) return <DetailSkeleton />;

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold text-navy-900">Scooter Not Found</h1>
        <p className="text-slate-600 mt-2">{error || 'This product may no longer be available.'}</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy-900 text-white px-5 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Showroom
        </Link>
      </div>
    );
  }

  const brand = product.brandId || {};
  const hasVariants = product.variants && product.variants.length > 0;
  const activeVariant = hasVariants ? product.variants[selectedVariantIdx] : null;

  const images =
    product.images?.length > 0
      ? product.images
      : brand.image
      ? [brand.image]
      : [];

  const displayPrice = activeVariant
    ? activeVariant.priceDisplay
    : product.priceDisplay || 'Contact for Price';

  const specRows = [
    { label: 'Brand', value: brand.name },
    { label: 'Model', value: product.modelName },
    {
      label: 'Battery Type',
      value: activeVariant ? activeVariant.batteryType : product.batteryType,
    },
    {
      label: 'Battery Capacity / Power Spec',
      value: activeVariant ? activeVariant.batteryCapacity : product.batteryCapacity,
    },
    {
      label: 'Motor Power',
      value: (activeVariant && activeVariant.motorPower) || product.motorPower,
    },
    {
      label: 'Claimed Riding Range',
      value: activeVariant ? activeVariant.mileage : product.mileage,
    },
    { label: 'Charging Information', value: product.chargingInfo },
    {
      label: 'Warranty',
      value: (activeVariant && activeVariant.warranty) || product.warranty,
    },
  ].filter((row) => row.value && String(row.value).trim() !== '');

  const additionalCharges =
    product.additionalCharges?.length > 0
      ? product.additionalCharges
      : brand.additionalCharges || [];

  const waDigits = (showroom.whatsappNumber || '').replace(/[^\d]/g, '');
  const enquiryText = `Hello NEW INDIA MOTORS, I would like details for ${brand.name || ''} ${
    product.modelName
  }${activeVariant ? ` (${activeVariant.label})` : ''}.`;

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Back Button & Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex flex-wrap items-center gap-3">
            <BackButton
              fallbackTo={brand.slug ? `/brands/${brand.slug}` : '/'}
              label="Back"
            />
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
              <Link to="/" className="hover:text-navy-900 font-medium">
                Home
              </Link>
              <span>/</span>
              {brand.slug && (
                <>
                  <Link to={`/brands/${brand.slug}`} className="hover:text-navy-900 font-medium">
                    {brand.name}
                  </Link>
                  <span>/</span>
                </>
              )}
              <span className="text-navy-900 font-semibold">{product.modelName}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Responsive Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-soft aspect-[4/3] relative">
              {images.length > 0 ? (
                <motion.img
                  key={images[activeImageIdx]}
                  initial={{ opacity: 0.3, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  src={resolveMediaUrl(images[activeImageIdx])}
                  alt={`${product.modelName} view ${activeImageIdx + 1}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                  <Zap className="w-16 h-16 mb-3 opacity-30" />
                  <p className="text-sm">Image configurable via Admin Panel</p>
                </div>
              )}

              {product.isRtoRequired && (
                <span className="absolute top-4 left-4 rounded-full bg-navy-900 text-white text-xs font-bold px-3.5 py-1.5 shadow">
                  RTO Registration Model
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activeImageIdx === idx
                        ? 'border-electric-600 ring-2 ring-electric-500/20'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveMediaUrl(img)}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Core Info, Variant Selector & CTA */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-electric-600 bg-electric-50 px-3 py-1 rounded-full">
                {brand.name || 'Electric Scooter'}
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-navy-900 mt-3">
                {product.modelName}
              </h1>
              {product.description && (
                <p className="mt-3 text-slate-600 leading-relaxed text-sm sm:text-base">
                  {product.description}
                </p>
              )}
            </div>

            {/* Price Box */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-soft">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {activeVariant ? `Listed Price (${activeVariant.label})` : 'Showroom Price'}
              </div>
              <div className="font-display text-3xl sm:text-4xl font-extrabold text-navy-900 mt-1">
                {displayPrice}
              </div>
              {displayPrice === 'Contact for Price' ? (
                <p className="text-xs text-slate-500 mt-1.5">
                  Verified pricing and specifications are available directly from our Chennimalai
                  showroom.
                </p>
              ) : additionalCharges.length > 0 ? (
                <p className="text-xs text-amber-700 font-medium mt-1.5">
                  Excludes fitting charges listed separately below.
                </p>
              ) : null}

              {/* Quick Highlights */}
              {(activeVariant?.mileage || product.mileage || activeVariant?.batteryType || product.batteryType) && (
                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-4">
                  {(activeVariant?.batteryType || product.batteryType) && (
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-electric-50 text-electric-600 flex items-center justify-center shrink-0">
                        <Battery className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500">Battery</div>
                        <div className="text-sm font-bold text-navy-900">
                          {activeVariant ? activeVariant.batteryType : product.batteryType}{' '}
                          {(activeVariant ? activeVariant.batteryCapacity : product.batteryCapacity) || ''}
                        </div>
                      </div>
                    </div>
                  )}
                  {(activeVariant?.mileage || product.mileage) && (
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-eco-50 text-eco-600 flex items-center justify-center shrink-0">
                        <Gauge className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500">Claimed Range</div>
                        <div className="text-sm font-bold text-eco-700">
                          {activeVariant ? activeVariant.mileage : product.mileage}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Embedded Battery Variant Selector (e.g. Warivo 5 configs) */}
            {hasVariants && (
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-soft">
                <h2 className="font-display font-bold text-navy-900 text-base mb-3">
                  Choose Battery Configuration
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v._id || v.label}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`text-left rounded-xl p-3.5 border transition-all ${
                        selectedVariantIdx === idx
                          ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                          : 'bg-slate-50 text-navy-900 border-slate-200 hover:border-electric-500'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm">{v.label}</span>
                        <span
                          className={`text-sm font-extrabold ${
                            selectedVariantIdx === idx ? 'text-eco-400' : 'text-electric-700'
                          }`}
                        >
                          {v.priceDisplay}
                        </span>
                      </div>
                      <div
                        className={`text-xs mt-1 ${
                          selectedVariantIdx === idx ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        Claimed Range: {v.mileage}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sibling Configuration Switcher (e.g. Franklin Power+ 5 configs) */}
            {!hasVariants && relatedVariants.length > 1 && brand.slug === 'franklin' && (
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-soft">
                <h2 className="font-display font-bold text-navy-900 text-base mb-3">
                  All Franklin Power+ Configurations
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {relatedVariants.map((sib) => {
                    const isCurrent = sib._id === product._id;
                    return (
                      <Link
                        key={sib._id}
                        to={`/products/${sib.slug || sib._id}`}
                        replace
                        className={`rounded-xl p-3 border transition-all ${
                          isCurrent
                            ? 'bg-navy-900 text-white border-navy-900'
                            : 'bg-slate-50 text-navy-900 border-slate-200 hover:border-electric-500'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-xs sm:text-sm">
                            {sib.batteryType} {sib.batteryCapacity}
                          </span>
                          <span
                            className={`text-sm font-extrabold ${
                              isCurrent ? 'text-eco-400' : 'text-electric-700'
                            }`}
                          >
                            {sib.priceDisplay}
                          </span>
                        </div>
                        <div
                          className={`text-xs mt-0.5 ${
                            isCurrent ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          Range: {sib.mileage}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Available Colors */}
            {product.colors?.length > 0 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-soft">
                <h2 className="font-display font-bold text-navy-900 text-sm uppercase tracking-wider mb-3">
                  Available Colours
                </h2>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <span
                      key={color}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 text-navy-900 text-xs font-semibold"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() =>
                  onOpenEnquiry &&
                  onOpenEnquiry({
                    brandId: brand._id,
                    productId: product._id,
                    productName: `${brand.name || ''} ${product.modelName}`.trim(),
                    selectedVariant: activeVariant ? activeVariant.label : '',
                  })
                }
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 hover:bg-electric-600 text-white font-semibold px-6 py-3.5 shadow-md transition-colors"
              >
                <MessageSquare className="w-5 h-5" />
                Enquire Now
              </button>

              {waDigits ? (
                <a
                  href={`https://wa.me/${waDigits}?text=${encodeURIComponent(enquiryText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-eco-600 hover:bg-eco-500 text-white font-semibold px-6 py-3.5 shadow-md transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  WhatsApp Enquiry
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onOpenEnquiry &&
                    onOpenEnquiry({
                      brandId: brand._id,
                      productId: product._id,
                      productName: `${brand.name || ''} ${product.modelName}`.trim(),
                      selectedVariant: activeVariant ? activeVariant.label : '',
                    })
                  }
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-eco-600 hover:bg-eco-500 text-white font-semibold px-6 py-3.5 shadow-md transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  Request Callback / WhatsApp
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Specification Table & Additional Charges / Features */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-soft">
            <div className="px-6 py-4 bg-navy-900 text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-eco-400" />
              <h2 className="font-display font-bold text-lg">Technical Specifications</h2>
            </div>
            {specRows.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {specRows.map((row) => (
                  <div
                    key={row.label}
                    className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-4 text-sm"
                  >
                    <span className="text-slate-500 font-medium">{row.label}</span>
                    <span className="font-semibold text-navy-900">{row.value}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-sm text-slate-500">
                Detailed specifications for this model are pending verification and can be confirmed
                at our showroom.
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            {additionalCharges.length > 0 && (
              <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-6 shadow-soft">
                <div className="flex items-center gap-2 font-display font-bold text-navy-900 text-lg mb-2">
                  <Info className="w-5 h-5 text-amber-600" />
                  Additional Fitting Charges
                </div>
                <p className="text-xs text-slate-600 mb-4">
                  These charges are separate from the listed scooter price:
                </p>
                <div className="space-y-2.5">
                  {additionalCharges.map((ch) => (
                    <div
                      key={ch.label}
                      className="rounded-xl bg-white border border-amber-200 px-4 py-3 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-sm font-semibold text-navy-900">{ch.label}</div>
                        {ch.note && <div className="text-[11px] text-slate-500">{ch.note}</div>}
                      </div>
                      <div className="font-display font-extrabold text-navy-900">
                        ₹{Number(ch.amount).toLocaleString('en-IN')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {product.features?.length > 0 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-soft">
                <h2 className="font-display font-bold text-navy-900 text-lg mb-4">
                  Key Highlights
                </h2>
                <ul className="space-y-2.5">
                  {product.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-eco-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

