import { Link } from 'react-router-dom';
import { Store, ShieldCheck, Wrench, Headphones, MapPin, ArrowRight } from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import BackButton from '../components/BackButton';

export default function AboutPage({ onOpenEnquiry }) {
  const { showroom } = useShowroom();

  const pillars = [
    {
      icon: Store,
      title: 'Multi-Brand EV Showroom',
      desc: 'Compare Franklin Power+, Warivo, and BGAUSS electric scooters side by side in our Chennimalai showroom.',
    },
    {
      icon: ShieldCheck,
      title: 'Verified EV Specifications',
      desc: 'Accurate battery configurations, riding ranges, and warranty details across every scooter model.',
    },
    {
      icon: Wrench,
      title: 'Sales, Service & Genuine Spares',
      desc: 'Complete maintenance, battery diagnostics, and genuine spare parts support after your purchase.',
    },
    {
      icon: Headphones,
      title: 'Dedicated Customer Support',
      desc: 'Personalized guidance on Lead Acid, Graphene, and Lithium configurations, warranty terms, and test rides.',
    },
  ];

  return (
    <div className="min-h-[80vh] bg-slate-50 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <BackButton fallbackTo="/" label="Back to Home" />
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 shadow-soft grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-eco-600">
              About {showroom.showroomName || 'NEW INDIA MOTORS'}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-navy-900">
              Your Trusted Electric Scooter Dealership in Chennimalai
            </h1>
            <p className="text-slate-600 leading-relaxed">
              Located at{' '}
              <strong className="text-navy-900">
                {showroom.address ||
                  'South Raja Street, Chennimalai – 638051, Erode District, Tamil Nadu, India.'}
              </strong>
              , NEW INDIA MOTORS offers dependable electric mobility backed by{' '}
              <strong className="text-navy-900">
                {showroom.subtitle || 'Sales | Service | Spares'}
              </strong>
              .
            </p>
            <p className="text-slate-600 leading-relaxed">
              <em>&ldquo;{showroom.tagline || 'Ride Smart... Live Better...'}&rdquo;</em> — Our team
              helps families, students, and daily commuters select reliable electric scooters with
              verified specifications and dependable after-sales support.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/brands"
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-electric-600 text-white text-sm font-semibold px-5 py-3 transition-colors"
              >
                Explore Brands
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => onOpenEnquiry && onOpenEnquiry()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 hover:border-navy-900 text-navy-900 text-sm font-semibold px-5 py-3 transition-colors"
              >
                Book a Test Ride / Enquire
              </button>
              <a
                href={
                  showroom.googleMapsUrl ||
                  'https://www.google.com/maps/search/?api=1&query=New+India+Motors+South+Raja+Street+Chennimalai+638051+Tamil+Nadu+India'
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-eco-50 border border-eco-200 text-eco-700 hover:bg-eco-100 text-sm font-semibold px-5 py-3 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                View on Google Maps
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src="/images/showroom-front.jpg"
              alt="NEW INDIA MOTORS Multi-Brand EV Bike Showroom, Chennimalai"
              className="w-full h-72 object-cover rounded-2xl border border-slate-200 shadow-md"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-soft space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-electric-50 border border-electric-200 text-electric-700 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-display font-bold text-navy-900 text-lg">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
