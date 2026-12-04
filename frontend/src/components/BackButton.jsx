import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function BackButton({
  fallbackTo = '/',
  label = 'Back',
  className = '',
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`inline-flex items-center gap-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-navy-900 text-xs sm:text-sm font-semibold px-3.5 py-2 shadow-sm transition-colors ${className}`}
    >
      <ArrowLeft className="w-4 h-4 text-electric-600" />
      <span>{label}</span>
    </button>
  );
}
