import { useState, useEffect } from 'react';
import { X, Send, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api, getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function EnquiryModal({
  isOpen,
  onClose,
  brandId = null,
  productId = null,
  productName = '',
  selectedVariant = '',
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm((prev) => ({
        ...prev,
        message: productName
          ? `I would like to know more about ${productName}${
              selectedVariant ? ` (${selectedVariant})` : ''
            }.`
          : prev.message,
      }));
    }
  }, [isOpen, productName, selectedVariant]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.phone.trim()) {
      showToast('Please enter your name and phone number.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await api.submitEnquiry({
        ...form,
        brandId,
        productId,
        selectedVariant,
      });
      showToast('Enquiry sent! Our showroom team will contact you shortly.', 'success');
      setForm({ customerName: '', phone: '', email: '', message: '' });
      onClose();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-electric-600 mb-1">
                  NEW INDIA MOTORS • Chennimalai
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-navy-900">
                  Scooter Enquiry
                </h3>
                {productName && (
                  <p className="text-sm text-slate-600 mt-1">
                    Model: <span className="font-semibold text-navy-900">{productName}</span>
                    {selectedVariant ? ` — ${selectedVariant}` : ''}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Message / Questions
                </label>
                <textarea
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Ask about test ride, on-road pricing, battery warranty, or availability..."
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-electric-600 text-white text-sm font-semibold px-6 py-2.5 shadow-sm transition-colors disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Submit Enquiry
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

