import { ShieldCheck } from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import BackButton from '../components/BackButton';

export default function PrivacyPolicyPage() {
  const { showroom } = useShowroom();

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-slate-200 p-6 sm:p-10 shadow-soft">
        <div className="mb-6">
          <BackButton fallbackTo="/" label="Back" />
        </div>

        <div className="flex items-center gap-3 mb-4">
          <ShieldCheck className="w-7 h-7 text-eco-600" />
          <h1 className="font-display text-3xl font-bold text-navy-900">Privacy Policy</h1>
        </div>

        <div className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
          <p>
            <strong>{showroom.showroomName || 'NEW INDIA MOTORS'}</strong>, located at{' '}
            {showroom.address}, respects the privacy of every customer visiting our website and
            submitting scooter enquiries.
          </p>
          <h2 className="font-display font-bold text-navy-900 text-lg pt-2">
            Information We Collect
          </h2>
          <p>
            When you submit an enquiry form, we collect your name, phone number, optional email
            address, and the electric scooter model you are interested in solely to respond to your
            sales, service, or spares request.
          </p>
          <h2 className="font-display font-bold text-navy-900 text-lg pt-2">
            How We Use Your Information
          </h2>
          <p>
            Your contact information is used only by authorized showroom staff at NEW INDIA MOTORS
            to provide pricing, availability, warranty guidance, and test-ride scheduling. We do not
            sell or rent customer contact details to third parties.
          </p>
        </div>
      </div>
    </div>
  );
}

