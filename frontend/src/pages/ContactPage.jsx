import { useState } from 'react';
import {
  MapPin,
  Phone,
  MessageCircle,
  Mail,
  ExternalLink,
  Send,
  Loader2,
  Clock,
} from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { useToast } from '../context/ToastContext';
import { api, getErrorMessage } from '../services/api';
import BackButton from '../components/BackButton';

export default function ContactPage() {
  const { showroom } = useShowroom();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const cleanPhone = (val) => (val || '').replace(/[^+\d]/g, '');
  const cleanWa = (val) => (val || '').replace(/[^\d]/g, '');
  const primaryTel = cleanPhone(showroom.phonePrimary);
  const secondaryTel = cleanPhone(showroom.phoneSecondary);
  const waDigits = cleanWa(showroom.whatsappNumber);

  const mapsUrl =
    showroom.googleMapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=New+India+Motors+South+Raja+Street+Chennimalai+638051+Tamil+Nadu+India';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.phone.trim()) {
      showToast('Please enter your name and phone number.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.submitEnquiry(form);
      showToast('Enquiry sent! Our showroom team will contact you soon.', 'success');
      setForm({ customerName: '', phone: '', email: '', message: '' });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-slate-50 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <BackButton fallbackTo="/" label="Back to Home" />
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-eco-600">
            Visit or Reach Us
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-navy-900 mt-1">
            Contact {showroom.showroomName || 'NEW INDIA MOTORS'}
          </h1>
          <p className="text-slate-600 mt-2 text-sm sm:text-base max-w-2xl">
            Visit our electric scooter showroom in Chennimalai for test rides, pricing, battery
            warranty details, service, and genuine spares.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Details & Map */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-soft space-y-4">
              <h2 className="font-display text-xl font-bold text-navy-900">Showroom Information</h2>

              <div className="flex items-start gap-3 text-sm text-slate-700">
                <MapPin className="w-5 h-5 text-eco-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-navy-900">
                    {showroom.showroomName || 'NEW INDIA MOTORS'}
                  </div>
                  <div>
                    {showroom.address ||
                      'South Raja Street, Chennimalai – 638051, Erode District, Tamil Nadu, India.'}
                  </div>
                </div>
              </div>

              {showroom.businessHours && (
                <div className="flex items-center gap-3 text-sm text-slate-700">
                  <Clock className="w-5 h-5 text-electric-600 shrink-0" />
                  <span>{showroom.businessHours}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                {primaryTel && (
                  <a
                    href={`tel:${primaryTel}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-electric-600 hover:bg-electric-500 text-white text-sm font-semibold px-4 py-2.5"
                  >
                    <Phone className="w-4 h-4" />
                    Call Now ({showroom.phonePrimary})
                  </a>
                )}
                {secondaryTel && (
                  <a
                    href={`tel:${secondaryTel}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 text-navy-900 text-sm font-semibold px-4 py-2.5"
                  >
                    <Phone className="w-4 h-4 text-electric-600" />
                    {showroom.phoneSecondary}
                  </a>
                )}
                {waDigits && (
                  <a
                    href={`https://wa.me/${waDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-eco-600 hover:bg-eco-500 text-white text-sm font-semibold px-4 py-2.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </a>
                )}
                {showroom.email && (
                  <a
                    href={`mailto:${showroom.email}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 text-navy-900 text-sm font-semibold px-4 py-2.5"
                  >
                    <Mail className="w-4 h-4 text-electric-600" />
                    {showroom.email}
                  </a>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-soft space-y-3">
              {showroom.googleMapsEmbedUrl && (
                <div className="overflow-hidden rounded-xl border border-slate-200 h-56 bg-slate-100">
                  <iframe
                    title="New India Motors Chennimalai Map"
                    src={showroom.googleMapsEmbedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-eco-600 hover:bg-eco-500 text-white text-sm font-semibold px-4 py-3 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                View Location on Google Maps
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Direct Enquiry Form */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-soft">
              <h2 className="font-display text-xl font-bold text-navy-900 mb-1">
                Send an Enquiry
              </h2>
              <p className="text-sm text-slate-500 mb-5">
                Leave your details and our Chennimalai showroom team will call you back.
              </p>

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
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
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
                      placeholder="Mobile number"
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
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
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Message / Scooter Interest
                  </label>
                  <textarea
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us which brand or model you are interested in..."
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 hover:bg-electric-600 text-white font-semibold py-3 transition-colors disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Submit Enquiry
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
