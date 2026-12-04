import { MessageCircle } from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';

export default function FloatingWhatsApp({ onOpenEnquiry }) {
  const { showroom } = useShowroom();
  const waDigits = (showroom.whatsappNumber || '').replace(/[^\d]/g, '');

  if (waDigits) {
    return (
      <a
        href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
          'Hello NEW INDIA MOTORS, I would like to enquire about electric scooters.'
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-eco-600 hover:bg-eco-500 text-white px-4 py-3.5 shadow-xl hover:scale-105 transition-all"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline text-sm font-semibold">WhatsApp</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onOpenEnquiry && onOpenEnquiry()}
      aria-label="Enquire with Showroom"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-eco-600 hover:bg-eco-500 text-white px-4 py-3.5 shadow-xl hover:scale-105 transition-all"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline text-sm font-semibold">Enquire Now</span>
    </button>
  );
}

