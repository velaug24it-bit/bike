import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const DEFAULT_SHOWROOM = {
  showroomName: 'NEW INDIA MOTORS',
  subtitle: 'Sales | Service | Spares',
  tagline: 'Ride Smart... Live Better...',
  address: 'South Raja Street, Chennimalai – 638051, Erode District, Tamil Nadu, India.',
  shortAddress: 'South Raja Street, Chennimalai, Erode, Tamil Nadu – 638051',
  phonePrimary: '98657 50184',
  phoneSecondary: '97860 00515',
  whatsappNumber: '919865750184',
  email: 'newindiamotors2026@gmail.com',
  businessHours: '',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=New+India+Motors+South+Raja+Street+Chennimalai+638051+Tamil+Nadu+India',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=South%20Raja%20Street%20Chennimalai%20638051%20Tamil%20Nadu%20India&t=&z=16&ie=UTF8&iwloc=&output=embed',
  socialLinks: { facebook: '', instagram: '', youtube: '' },
  additionalCharges: [
    { label: 'Mandatory Fittings', amount: 2500, appliesTo: 'Warivo' },
    { label: 'Extra Fittings', amount: 3500, appliesTo: 'Warivo' },
  ],
};

const ShowroomContext = createContext(null);

export function ShowroomProvider({ children }) {
  const [showroom, setShowroom] = useState(DEFAULT_SHOWROOM);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshShowroom = useCallback(async () => {
    setError('');
    try {
      const [showroomRes, brandsRes, productsRes] = await Promise.all([
        api.getShowroom(),
        api.getBrands(),
        api.getProducts(),
      ]);
      if (showroomRes.data?.data) {
        setShowroom({ ...DEFAULT_SHOWROOM, ...showroomRes.data.data });
      }
      if (Array.isArray(brandsRes.data?.data)) {
        setBrands(brandsRes.data.data);
      }
      if (Array.isArray(productsRes.data?.data)) {
        setProducts(productsRes.data.data);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'Unable to connect to showroom catalogue server. Please retry.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshShowroom();
  }, [refreshShowroom]);

  return (
    <ShowroomContext.Provider
      value={{ showroom, brands, products, loading, error, refreshShowroom }}
    >
      {children}
    </ShowroomContext.Provider>
  );
}

export function useShowroom() {
  const ctx = useContext(ShowroomContext);
  if (!ctx) throw new Error('useShowroom must be used within ShowroomProvider');
  return ctx;
}
