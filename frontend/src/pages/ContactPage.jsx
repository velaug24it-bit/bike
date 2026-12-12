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
import { formatWaHref, getShowroomContacts } from '../utils/contact';
import BackButton from '../components/BackButton';

export default function ContactPage() {
  const { showroom } = useShowroom();
  const { showToast } = useToast();
  const contacts = getShowroomContacts(showroom);

  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const mapsUrl =
    showroom.googleMapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=New+India+Motors+South+Raja+Street+Chennimalai+638051+Tamil+Nadu+India';

  const emailSubject = encodeURIComponent(
    `Scooter Enquiry - ${form.customerName || 'Website Visitor'}`
  );
  const emailBody = encodeURIComponent(
    `Name: ${form.customerName}\nPhone: ${form.phone}\nEmail: ${form.email}\n\nMessage:\n${form.message}`
  );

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
            Visit our electric scooter showroom in Chennimalai for test rides, battery warranty
            details, service, and genuine spares.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Details & Map */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-soft space-y-5">
              <h2 className="font-display text-xl font-bold text-navy-900">Showroom Contact</h2>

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

              {/* Call & WhatsApp Cards for Both Numbers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                  <div className="text-[11px] font-bold uppercase text-slate-500">
                    Mobile / WhatsApp 1
                  </div>
                  <div className="font-display font-extrabold text-lg text-navy-900">
                    {contacts.phonePrimary}
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={contacts.telPrimary}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy-900 hover:bg-electric-600 text-white text-xs font-semibold py-2 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call
                    </a>
                    <a
                      href={formatWaHref(contacts.phonePrimary)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-eco-600 hover:bg-eco-500 text-white text-xs font-semibold py-2 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                  <div className="text-[11px] font-bold uppercase text-slate-500">
                    Mobile / WhatsApp 2
                  </div>
                  <div className="font-display font-extrabold text-lg text-navy-900">
                    {contacts.phoneSecondary}
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={contacts.telSecondary}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy-900 hover:bg-electric-600 text-white text-xs font-semibold py-2 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call
                    </a>
                    <a
                      href={formatWaHref(contacts.phoneSecondary)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-eco-600 hover:bg-eco-500 text-white text-xs font-semibold py-2 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </div>

              {/* Official Email */}
              <a
                href={`mailto:${contacts.email}`}
                className="flex items-center justify-between rounded-xl bg-electric-50 hover:bg-electric-100 border border-electric-200 px-4 py-3 text-sm font-semibold text-navy-900 transition-colors"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-electric-600" />
                  <span>{contacts.email}</span>
                </span>
                <span className="text-xs font-bold text-electric-700">Send Email →</span>
              </a>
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

          {/* Direct Enquiry Form + Direct Email Trigger */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-soft">
              <h2 className="font-display text-xl font-bold text-navy-900 mb-1">
                Send an Enquiry
              </h2>
              <p className="text-sm text-slate-500 mb-5">
                Leave your details and our Chennimalai showroom team will reach out by call,
                WhatsApp, or email.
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

                <div className="space-y-2.5">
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

                  <a
                    href={`mailto:${contacts.email}?subject=${emailSubject}&body=${emailBody}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 hover:border-electric-600 text-navy-900 text-sm font-semibold py-2.5 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-electric-600" />
                    Or Send Directly to {contacts.email}
                  </a>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
