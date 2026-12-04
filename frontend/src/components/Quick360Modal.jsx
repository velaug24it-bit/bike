import { X, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Viewer360 from './Viewer360';

export default function Quick360Modal({ isOpen, onClose, item }) {
  if (!item) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-navy-950/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-3xl rounded-3xl bg-white p-5 sm:p-7 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-electric-600">
                  {item.brandName || 'NEW INDIA MOTORS'} • Interactive 360° Studio View
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-navy-900 mt-0.5">
                  {item.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close 360 view"
                className="p-2 rounded-xl text-slate-400 hover:text-navy-900 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <Viewer360
              images={item.images || []}
              images360={item.images360 || []}
              alt={item.title}
              badge={item.badge || ''}
            />

            {item.detailsLink && (
              <div className="mt-4 flex justify-end">
                <Link
                  to={item.detailsLink}
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-electric-600 text-white text-sm font-semibold px-5 py-2.5 transition-colors"
                >
                  Open Full Details
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
