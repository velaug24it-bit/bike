import { useState } from 'react';
import { MessageCircle, Phone, Mail, X, MessageSquare } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShowroom } from '../context/ShowroomContext';
import { formatWaHref, getShowroomContacts } from '../utils/contact';

export default function FloatingWhatsApp({ onOpenEnquiry, hideOnMobile = false }) {
  const [open, setOpen] = useState(false);
  const { showroom } = useShowroom();
  const contacts = getShowroomContacts(showroom);

  const defaultWaText =
    'Hello NEW INDIA MOTORS, I would like to enquire about your electric scooters.';

  return (
    <div
      className={`fixed bottom-5 right-5 z-30 flex-col items-end gap-2.5 ${
        hideOnMobile ? 'hidden sm:flex' : 'flex'
      }`}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="w-72 rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="bg-navy-950 text-white px-4 py-3 flex items-center justify-between">
              <div>
                <div className="font-display font-bold text-sm">NEW INDIA MOTORS</div>
                <div className="text-[11px] text-eco-400">Chat, Call or Email Showroom</div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-white p-1"
                aria-label="Close contact menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 space-y-2 text-sm">
              <a
                href={formatWaHref(contacts.phonePrimary, defaultWaText)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl bg-eco-50 hover:bg-eco-100 border border-eco-200 px-3.5 py-2.5 text-eco-800 font-semibold transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-eco-600" />
                  WhatsApp 1
                </span>
                <span className="text-xs font-bold">{contacts.phonePrimary}</span>
              </a>

              <a
                href={formatWaHref(contacts.phoneSecondary, defaultWaText)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl bg-eco-50 hover:bg-eco-100 border border-eco-200 px-3.5 py-2.5 text-eco-800 font-semibold transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-eco-600" />
                  WhatsApp 2
                </span>
                <span className="text-xs font-bold">{contacts.phoneSecondary}</span>
              </a>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={contacts.telPrimary}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-900 text-xs font-semibold py-2.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-electric-600" />
                  Call Now
                </a>
                <a
                  href={`mailto:${contacts.email}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-900 text-xs font-semibold py-2.5 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-electric-600" />
                  Email Us
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenEnquiry && onOpenEnquiry();
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 hover:bg-electric-600 text-white text-xs font-semibold py-2.5 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 text-eco-400" />
                Quick Enquiry Form
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="WhatsApp and Contact Options"
        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-eco-600 to-eco-500 hover:from-eco-500 hover:to-eco-400 text-white px-4 py-3.5 shadow-xl shadow-eco-600/30 hover:scale-105 transition-all"
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
        <span className="hidden sm:inline text-sm font-bold">WhatsApp / Call</span>
      </button>
    </div>
  );
}
