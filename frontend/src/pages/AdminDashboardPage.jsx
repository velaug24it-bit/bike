import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Upload,
  LogOut,
  CheckCircle2,
  XCircle,
  Layers,
  Bike,
  Settings,
  Inbox,
  Save,
  Loader2,
  X,
} from 'lucide-react';
import { api, getErrorMessage, resolveMediaUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useShowroom } from '../context/ShowroomContext';
import AdminLoginPage from './AdminLoginPage';
import BackButton from '../components/BackButton';

const EMPTY_BRAND_FORM = {
  _id: null,
  name: '',
  slug: '',
  slotOrder: 4,
  isConfigured: true,
  active: true,
  logo: '',
  image: '',
  bannerImage: '',
  tagline: '',
  description: '',
  warrantyInfo: [],
  additionalCharges: [],
};

const EMPTY_PRODUCT_FORM = {
  _id: null,
  brandId: '',
  modelName: '',
  description: '',
  price: '',
  priceDisplay: '',
  batteryType: '',
  batteryCapacity: '',
  motorPower: '',
  mileage: '',
  chargingInfo: '',
  warranty: '',
  colorsText: '',
  featuresText: '',
  images: [],
  images360: [],
  variants: [],
  additionalCharges: [],
  isRtoRequired: false,
  available: true,
  displayOrder: 0,
};

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const { refreshShowroom } = useShowroom();

  const [authChecking, setAuthChecking] = useState(true);
  const [admin, setAdmin] = useState(null);
  const [activeTab, setActiveTab] = useState('products');

  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [showroomForm, setShowroomForm] = useState(null);
  const [savingShowroom, setSavingShowroom] = useState(false);

  const [selectedBrandFilter, setSelectedBrandFilter] = useState('all');

  // Modals for Brand & Product editing
  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [brandForm, setBrandForm] = useState(EMPTY_BRAND_FORM);
  const [savingBrand, setSavingBrand] = useState(false);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  const [uploadingField, setUploadingField] = useState('');

  const loadAllAdminData = useCallback(async () => {
    try {
      const [brandsRes, productsRes, showroomRes, enquiriesRes] = await Promise.all([
        api.getBrands(true),
        api.getProducts({ includeUnavailable: true }),
        api.getShowroom(),
        api.getEnquiries(),
      ]);
      setBrands(brandsRes.data.data || []);
      setProducts(productsRes.data.data || []);
      setShowroomForm(showroomRes.data.data || null);
      setEnquiries(enquiriesRes.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load dashboard data'), 'error');
    }
  }, [showToast]);

  useEffect(() => {
    async function verifySession() {
      const token = localStorage.getItem('nim_admin_token');
      if (!token) {
        setAuthChecking(false);
        return;
      }
      try {
        const res = await api.adminProfile();
        setAdmin(res.data.admin);
        await loadAllAdminData();
      } catch {
        localStorage.removeItem('nim_admin_token');
        localStorage.removeItem('nim_admin_user');
      } finally {
        setAuthChecking(false);
      }
    }
    verifySession();
  }, [loadAllAdminData]);

  const handleLogout = () => {
    localStorage.removeItem('nim_admin_token');
    localStorage.removeItem('nim_admin_user');
    setAdmin(null);
    showToast('Logged out', 'info');
  };

  const handleFileUpload = async (file, onSuccess, fieldKey) => {
    if (!file) return;
    setUploadingField(fieldKey);
    try {
      const res = await api.uploadImage(file);
      onSuccess(res.data.url);
      showToast('Image uploaded successfully', 'success');
    } catch (err) {
      showToast(getErrorMessage(err, 'Upload failed'), 'error');
    } finally {
      setUploadingField('');
    }
  };

  // --- Brand CRUD ---
  const openEditBrand = (b) => {
    setBrandForm({
      _id: b._id,
      name: b.name || '',
      slug: b.slug || '',
      slotOrder: b.slotOrder ?? 1,
      isConfigured: b.isConfigured ?? true,
      active: b.active ?? true,
      logo: b.logo || '',
      image: b.image || '',
      bannerImage: b.bannerImage || '',
      tagline: b.tagline || '',
      description: b.description || '',
      warrantyInfo: b.warrantyInfo || [],
      additionalCharges: b.additionalCharges || [],
    });
    setBrandModalOpen(true);
  };

  const openNewBrand = () => {
    setBrandForm({ ...EMPTY_BRAND_FORM, slotOrder: brands.length + 1 });
    setBrandModalOpen(true);
  };

  const handleSaveBrand = async (e) => {
    e.preventDefault();
    setSavingBrand(true);
    try {
      const payload = { ...brandForm };
      delete payload._id;
      if (brandForm._id) {
        await api.updateBrand(brandForm._id, payload);
        showToast('Brand updated', 'success');
      } else {
        await api.createBrand(payload);
        showToast('Brand created', 'success');
      }
      setBrandModalOpen(false);
      await loadAllAdminData();
      await refreshShowroom();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingBrand(false);
    }
  };

  const handleDeleteBrand = async (brand) => {
    if (!window.confirm(`Delete brand "${brand.name}" and all its scooter models?`)) return;
    try {
      await api.deleteBrand(brand._id);
      showToast('Brand deleted', 'info');
      await loadAllAdminData();
      await refreshShowroom();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  // --- Product CRUD ---
  const openNewProduct = () => {
    const defaultBrand = brands.find((b) => b.isConfigured) || brands[0];
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      brandId: defaultBrand?._id || '',
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p) => {
    setProductForm({
      _id: p._id,
      brandId: p.brandId?._id || p.brandId || '',
      modelName: p.modelName || '',
      description: p.description || '',
      price: p.price === null || p.price === undefined ? '' : String(p.price),
      priceDisplay: p.priceDisplay || '',
      batteryType: p.batteryType || '',
      batteryCapacity: p.batteryCapacity || '',
      motorPower: p.motorPower || '',
      mileage: p.mileage || '',
      chargingInfo: p.chargingInfo || '',
      warranty: p.warranty || '',
      colorsText: (p.colors || []).join(', '),
      featuresText: (p.features || []).join('\n'),
      images: p.images || [],
      images360: p.images360 || [],
      variants: p.variants || [],
      additionalCharges: p.additionalCharges || [],
      isRtoRequired: Boolean(p.isRtoRequired),
      available: p.available ?? true,
      displayOrder: p.displayOrder ?? 0,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const numericPrice =
        productForm.price === '' || productForm.price === null ? null : Number(productForm.price);

      const payload = {
        brandId: productForm.brandId,
        modelName: productForm.modelName,
        description: productForm.description,
        price: numericPrice,
        priceDisplay:
          numericPrice !== null && !Number.isNaN(numericPrice)
            ? `₹${numericPrice.toLocaleString('en-IN')}`
            : productForm.priceDisplay || 'Contact for Price',
        batteryType: productForm.batteryType,
        batteryCapacity: productForm.batteryCapacity,
        motorPower: productForm.motorPower,
        mileage: productForm.mileage,
        chargingInfo: productForm.chargingInfo,
        warranty: productForm.warranty,
        colors: productForm.colorsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        features: productForm.featuresText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        images: productForm.images,
        images360: productForm.images360,
        variants: productForm.variants.map((v) => ({
          ...v,
          price: v.price === '' || v.price === null ? null : Number(v.price),
        })),
        additionalCharges: productForm.additionalCharges,
        isRtoRequired: productForm.isRtoRequired,
        available: productForm.available,
        displayOrder: Number(productForm.displayOrder) || 0,
      };

      if (productForm._id) {
        await api.updateProduct(productForm._id, payload);
        showToast('Scooter updated', 'success');
      } else {
        await api.createProduct(payload);
        showToast('Scooter added', 'success');
      }
      setProductModalOpen(false);
      await loadAllAdminData();
      await refreshShowroom();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleProductAvailability = async (p) => {
    try {
      await api.updateProduct(p._id, { available: !p.available });
      showToast(`${p.modelName} ${!p.available ? 'enabled' : 'disabled'}`, 'info');
      await loadAllAdminData();
      await refreshShowroom();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDeleteProduct = async (p) => {
    if (!window.confirm(`Delete "${p.modelName}"?`)) return;
    try {
      await api.deleteProduct(p._id);
      showToast('Product deleted', 'info');
      await loadAllAdminData();
      await refreshShowroom();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  // --- Showroom Settings ---
  const handleSaveShowroom = async (e) => {
    e.preventDefault();
    setSavingShowroom(true);
    try {
      await api.updateShowroom(showroomForm);
      showToast('Showroom settings saved', 'success');
      await refreshShowroom();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingShowroom(false);
    }
  };

  const handleEnquiryStatus = async (id, status) => {
    try {
      await api.updateEnquiryStatus(id, status);
      setEnquiries((prev) => prev.map((e) => (e._id === id ? { ...e, status } : e)));
      showToast('Enquiry status updated', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-electric-600" />
      </div>
    );
  }

  if (!admin) {
    return (
      <AdminLoginPage
        onLoginSuccess={(loggedAdmin) => {
          setAdmin(loggedAdmin);
          loadAllAdminData();
        }}
      />
    );
  }

  const visibleProducts =
    selectedBrandFilter === 'all'
      ? products
      : products.filter((p) => (p.brandId?._id || p.brandId) === selectedBrandFilter);

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="rounded-2xl bg-navy-900 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-soft">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-eco-400">
              NEW INDIA MOTORS • Admin Panel
            </span>
            <h1 className="font-display text-2xl font-bold mt-1">Showroom Management</h1>
            <p className="text-xs text-slate-300 mt-0.5">Signed in as {admin.email}</p>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <BackButton
              fallbackTo="/"
              label="Back"
              className="!bg-white/10 hover:!bg-white/20 !border-white/20 !text-white"
            />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2 text-sm font-semibold transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'products', label: `Scooter Models (${products.length})`, icon: Bike },
            { id: 'brands', label: `Brands & Slots (${brands.length})`, icon: Layers },
            { id: 'showroom', label: 'Showroom, Maps & Charges', icon: Settings },
            { id: 'enquiries', label: `Customer Enquiries (${enquiries.length})`, icon: Inbox },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-electric-500'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-soft space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-xl font-bold text-navy-900">Scooter Catalogue</h2>
                <select
                  value={selectedBrandFilter}
                  onChange={(e) => setSelectedBrandFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="all">All Brands</option>
                  {brands.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={openNewProduct}
                className="inline-flex items-center gap-2 rounded-xl bg-electric-600 hover:bg-electric-500 text-white text-sm font-semibold px-4 py-2.5"
              >
                <Plus className="w-4 h-4" />
                Add Scooter Model
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                    <th className="py-3 pr-4">Model</th>
                    <th className="py-3 pr-4">Brand</th>
                    <th className="py-3 pr-4">Price</th>
                    <th className="py-3 pr-4">Battery / Range</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleProducts.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 pr-4 font-semibold text-navy-900">
                        <div className="flex items-center gap-3">
                          {p.images?.[0] ? (
                            <img
                              src={resolveMediaUrl(p.images[0])}
                              alt={p.modelName}
                              className="w-11 h-9 rounded-lg object-cover border border-slate-200"
                            />
                          ) : null}
                          <span>{p.modelName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-slate-600">{p.brandId?.name || '—'}</td>
                      <td className="py-3.5 pr-4 font-semibold text-navy-900">
                        {p.priceDisplay || 'Contact for Price'}
                        {p.variants?.length > 0 && (
                          <span className="block text-[11px] text-slate-500 font-normal">
                            {p.variants.length} configs
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-600">
                        <div>{p.batteryType || '—'}</div>
                        <div className="text-xs text-eco-700">{p.mileage || ''}</div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <button
                          type="button"
                          onClick={() => handleToggleProductAvailability(p)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            p.available
                              ? 'bg-eco-50 text-eco-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {p.available ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" /> Active
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" /> Disabled
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-navy-900 hover:border-electric-500"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: BRANDS & SLOTS */}
        {activeTab === 'brands' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-soft space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-navy-900">
                  Brands & Configurable Slots
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Edit the 3 active brands, configure slots 4–6 when new brands join, or add
                  additional brands.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewBrand}
                className="inline-flex items-center gap-2 rounded-xl bg-electric-600 hover:bg-electric-500 text-white text-sm font-semibold px-4 py-2.5"
              >
                <Plus className="w-4 h-4" />
                Add Brand
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {brands.map((b) => (
                <div
                  key={b._id}
                  className="rounded-2xl border border-slate-200 p-5 flex flex-col justify-between bg-slate-50/50"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold uppercase text-slate-400">
                        Slot #{b.slotOrder}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          b.isConfigured
                            ? 'bg-eco-50 text-eco-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {b.isConfigured ? 'Configured' : 'Unconfigured Slot'}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-lg text-navy-900">{b.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      /{b.slug} • {b.modelCount || 0} active models
                    </p>
                    <p className="text-sm text-slate-600 mt-2 line-clamp-2">{b.description}</p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openEditBrand(b)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 text-white text-xs font-semibold px-3.5 py-2"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      {b.isConfigured ? 'Edit Brand' : 'Configure Slot'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBrand(b)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 text-red-600 text-xs font-semibold px-3 py-2 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SHOWROOM SETTINGS, MAPS & CHARGES */}
        {activeTab === 'showroom' && showroomForm && (
          <form
            onSubmit={handleSaveShowroom}
            className="rounded-2xl bg-white border border-slate-200 p-6 shadow-soft space-y-6"
          >
            <h2 className="font-display text-xl font-bold text-navy-900">
              Showroom Details, Contact & Google Maps
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Showroom Name
                </label>
                <input
                  type="text"
                  value={showroomForm.showroomName || ''}
                  onChange={(e) =>
                    setShowroomForm({ ...showroomForm, showroomName: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={showroomForm.subtitle || ''}
                  onChange={(e) => setShowroomForm({ ...showroomForm, subtitle: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Primary Phone (Click-to-Call)
                </label>
                <input
                  type="text"
                  value={showroomForm.phonePrimary || ''}
                  onChange={(e) =>
                    setShowroomForm({ ...showroomForm, phonePrimary: e.target.value })
                  }
                  placeholder="Enter verified showroom phone"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Secondary Phone
                </label>
                <input
                  type="text"
                  value={showroomForm.phoneSecondary || ''}
                  onChange={(e) =>
                    setShowroomForm({ ...showroomForm, phoneSecondary: e.target.value })
                  }
                  placeholder="Optional second phone"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  WhatsApp Number (with country code, e.g. 919876543210)
                </label>
                <input
                  type="text"
                  value={showroomForm.whatsappNumber || ''}
                  onChange={(e) =>
                    setShowroomForm({ ...showroomForm, whatsappNumber: e.target.value })
                  }
                  placeholder="e.g. 91XXXXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Showroom Email
                </label>
                <input
                  type="email"
                  value={showroomForm.email || ''}
                  onChange={(e) => setShowroomForm({ ...showroomForm, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Full Address
                </label>
                <input
                  type="text"
                  value={showroomForm.address || ''}
                  onChange={(e) => setShowroomForm({ ...showroomForm, address: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Google Maps Link
                </label>
                <input
                  type="url"
                  value={showroomForm.googleMapsUrl || ''}
                  onChange={(e) =>
                    setShowroomForm({ ...showroomForm, googleMapsUrl: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Google Maps Embed URL
                </label>
                <input
                  type="url"
                  value={showroomForm.googleMapsEmbedUrl || ''}
                  onChange={(e) =>
                    setShowroomForm({ ...showroomForm, googleMapsEmbedUrl: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Facebook URL
                </label>
                <input
                  type="url"
                  value={showroomForm.socialLinks?.facebook || ''}
                  onChange={(e) =>
                    setShowroomForm({
                      ...showroomForm,
                      socialLinks: { ...showroomForm.socialLinks, facebook: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Instagram URL
                </label>
                <input
                  type="url"
                  value={showroomForm.socialLinks?.instagram || ''}
                  onChange={(e) =>
                    setShowroomForm({
                      ...showroomForm,
                      socialLinks: { ...showroomForm.socialLinks, instagram: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            {/* Additional Fitting Charges */}
            <div className="pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display font-bold text-navy-900">
                  Additional Fitting Charges
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setShowroomForm({
                      ...showroomForm,
                      additionalCharges: [
                        ...(showroomForm.additionalCharges || []),
                        { label: '', amount: 0, appliesTo: '' },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-electric-600 hover:underline"
                >
                  + Add Charge
                </button>
              </div>
              <div className="space-y-2.5">
                {(showroomForm.additionalCharges || []).map((ch, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                    <input
                      type="text"
                      value={ch.label}
                      placeholder="Charge label"
                      onChange={(e) => {
                        const copy = [...showroomForm.additionalCharges];
                        copy[idx] = { ...copy[idx], label: e.target.value };
                        setShowroomForm({ ...showroomForm, additionalCharges: copy });
                      }}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      value={ch.amount}
                      placeholder="Amount (₹)"
                      onChange={(e) => {
                        const copy = [...showroomForm.additionalCharges];
                        copy[idx] = { ...copy[idx], amount: Number(e.target.value) };
                        setShowroomForm({ ...showroomForm, additionalCharges: copy });
                      }}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={ch.appliesTo}
                      placeholder="Applies to (e.g. Warivo)"
                      onChange={(e) => {
                        const copy = [...showroomForm.additionalCharges];
                        copy[idx] = { ...copy[idx], appliesTo: e.target.value };
                        setShowroomForm({ ...showroomForm, additionalCharges: copy });
                      }}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const copy = showroomForm.additionalCharges.filter((_, i) => i !== idx);
                        setShowroomForm({ ...showroomForm, additionalCharges: copy });
                      }}
                      className="text-xs text-red-600 font-semibold hover:underline text-left sm:text-center"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={savingShowroom}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-electric-600 text-white text-sm font-semibold px-6 py-3"
            >
              {savingShowroom ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save Showroom Settings
            </button>
          </form>
        )}

        {/* TAB 4: ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-soft space-y-4">
            <h2 className="font-display text-xl font-bold text-navy-900">Customer Enquiries</h2>
            {enquiries.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">No customer enquiries yet.</p>
            ) : (
              <div className="space-y-3">
                {enquiries.map((enq) => (
                  <div
                    key={enq._id}
                    className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-bold text-navy-900">
                        {enq.customerName} • <span className="text-electric-700">{enq.phone}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {enq.brandId?.name ? `${enq.brandId.name} ` : ''}
                        {enq.productId?.modelName ? `— ${enq.productId.modelName}` : ''}
                        {enq.selectedVariant ? ` (${enq.selectedVariant})` : ''}
                      </div>
                      {enq.message && (
                        <p className="text-sm text-slate-700 mt-2">{enq.message}</p>
                      )}
                    </div>
                    <select
                      value={enq.status}
                      onChange={(e) => handleEnquiryStatus(enq._id, e.target.value)}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold bg-white self-start sm:self-center"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* BRAND MODAL */}
      {brandModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold text-navy-900">
                {brandForm._id ? `Edit ${brandForm.name}` : 'Add New Brand'}
              </h3>
              <button
                type="button"
                onClick={() => setBrandModalOpen(false)}
                className="p-2 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBrand} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Brand Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={brandForm.name}
                    onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={brandForm.slug}
                    onChange={(e) => setBrandForm({ ...brandForm, slug: e.target.value })}
                    placeholder="auto-generated if empty"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Slot Order
                  </label>
                  <input
                    type="number"
                    value={brandForm.slotOrder}
                    onChange={(e) =>
                      setBrandForm({ ...brandForm, slotOrder: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex items-center gap-6 pt-5">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={brandForm.isConfigured}
                      onChange={(e) =>
                        setBrandForm({ ...brandForm, isConfigured: e.target.checked })
                      }
                    />
                    Publish on Homepage
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={brandForm.active}
                      onChange={(e) => setBrandForm({ ...brandForm, active: e.target.checked })}
                    />
                    Active
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  value={brandForm.tagline}
                  onChange={(e) => setBrandForm({ ...brandForm, tagline: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={brandForm.description}
                  onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              {/* Brand Logo & Card Image Uploads */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Brand Logo
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={brandForm.logo}
                      onChange={(e) => setBrandForm({ ...brandForm, logo: e.target.value })}
                      placeholder="/uploads/..."
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <label className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-xs font-semibold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingField === 'brand-logo' ? '...' : 'Upload'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(
                            e.target.files?.[0],
                            (url) => setBrandForm((prev) => ({ ...prev, logo: url })),
                            'brand-logo'
                          )
                        }
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Brand Card Image
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={brandForm.image}
                      onChange={(e) => setBrandForm({ ...brandForm, image: e.target.value })}
                      placeholder="/images/..."
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <label className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-xs font-semibold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingField === 'brand-image' ? '...' : 'Upload'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(
                            e.target.files?.[0],
                            (url) =>
                              setBrandForm((prev) => ({
                                ...prev,
                                image: url,
                                bannerImage: prev.bannerImage || url,
                              })),
                            'brand-image'
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Brand Additional Charges */}
              <div className="pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase text-slate-500">
                    Separate Additional Charges
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setBrandForm({
                        ...brandForm,
                        additionalCharges: [
                          ...brandForm.additionalCharges,
                          { label: '', amount: 0, note: '' },
                        ],
                      })
                    }
                    className="text-xs font-semibold text-electric-600"
                  >
                    + Add Charge
                  </button>
                </div>
                {brandForm.additionalCharges.map((ch, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-2 mb-2">
                    <input
                      type="text"
                      value={ch.label}
                      placeholder="Label"
                      onChange={(e) => {
                        const copy = [...brandForm.additionalCharges];
                        copy[idx] = { ...copy[idx], label: e.target.value };
                        setBrandForm({ ...brandForm, additionalCharges: copy });
                      }}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      value={ch.amount}
                      placeholder="Amount"
                      onChange={(e) => {
                        const copy = [...brandForm.additionalCharges];
                        copy[idx] = { ...copy[idx], amount: Number(e.target.value) };
                        setBrandForm({ ...brandForm, additionalCharges: copy });
                      }}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setBrandForm({
                          ...brandForm,
                          additionalCharges: brandForm.additionalCharges.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="text-xs text-red-600 font-semibold text-left"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setBrandModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBrand}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-900 text-white text-sm font-semibold px-5 py-2.5"
                >
                  {savingBrand && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Brand
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold text-navy-900">
                {productForm._id ? `Edit ${productForm.modelName}` : 'Add Scooter Model'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-2 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Brand *
                  </label>
                  <select
                    required
                    value={productForm.brandId}
                    onChange={(e) => setProductForm({ ...productForm, brandId: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="">Select Brand</option>
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Model Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.modelName}
                    onChange={(e) => setProductForm({ ...productForm, modelName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Base Price (₹ — leave blank for Contact for Price)
                  </label>
                  <input
                    type="number"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    placeholder="e.g. 62000"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Battery Type
                  </label>
                  <input
                    type="text"
                    value={productForm.batteryType}
                    onChange={(e) =>
                      setProductForm({ ...productForm, batteryType: e.target.value })
                    }
                    placeholder="Lithium / Lead Acid / Graphene"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Battery Capacity / Power Spec
                  </label>
                  <input
                    type="text"
                    value={productForm.batteryCapacity}
                    onChange={(e) =>
                      setProductForm({ ...productForm, batteryCapacity: e.target.value })
                    }
                    placeholder="e.g. 48V × 32Ah"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Motor Power
                  </label>
                  <input
                    type="text"
                    value={productForm.motorPower}
                    onChange={(e) =>
                      setProductForm({ ...productForm, motorPower: e.target.value })
                    }
                    placeholder="Leave blank if unverified"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Claimed Riding Range (Mileage)
                  </label>
                  <input
                    type="text"
                    value={productForm.mileage}
                    onChange={(e) => setProductForm({ ...productForm, mileage: e.target.value })}
                    placeholder="e.g. 60–80 km"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Charging Info
                  </label>
                  <input
                    type="text"
                    value={productForm.chargingInfo}
                    onChange={(e) =>
                      setProductForm({ ...productForm, chargingInfo: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Warranty Details
                  </label>
                  <input
                    type="text"
                    value={productForm.warranty}
                    onChange={(e) => setProductForm({ ...productForm, warranty: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Available Colours (comma separated)
                  </label>
                  <input
                    type="text"
                    value={productForm.colorsText}
                    onChange={(e) =>
                      setProductForm({ ...productForm, colorsText: e.target.value })
                    }
                    placeholder="Navy Blue, Pearl White"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex items-center gap-6 pt-5">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={productForm.available}
                      onChange={(e) =>
                        setProductForm({ ...productForm, available: e.target.checked })
                      }
                    />
                    Available
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={productForm.isRtoRequired}
                      onChange={(e) =>
                        setProductForm({ ...productForm, isRtoRequired: e.target.checked })
                      }
                    />
                    RTO Model
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              {/* Product Image Upload */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase text-slate-500">
                    Scooter Images
                  </label>
                  <label className="inline-flex items-center gap-1.5 rounded-lg bg-electric-50 text-electric-700 hover:bg-electric-100 px-3 py-1 text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingField === 'product-image' ? 'Uploading...' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(
                          e.target.files?.[0],
                          (url) =>
                            setProductForm((prev) => ({
                              ...prev,
                              images: [...prev.images, url],
                            })),
                          'product-image'
                        )
                      }
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {productForm.images.map((img, idx) => (
                    <div
                      key={`${img}-${idx}`}
                      className="relative w-20 h-16 rounded-xl overflow-hidden border border-slate-200"
                    >
                      <img
                        src={resolveMediaUrl(img)}
                        alt="Scooter"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setProductForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 360° Multi-Angle Images Upload */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase text-slate-500">
                    360° Spin Angle Images (optional multi-angle sequence)
                  </label>
                  <label className="inline-flex items-center gap-1.5 rounded-lg bg-eco-50 text-eco-700 hover:bg-eco-100 px-3 py-1 text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingField === 'product-360' ? 'Uploading...' : 'Add 360° Angle'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(
                          e.target.files?.[0],
                          (url) =>
                            setProductForm((prev) => ({
                              ...prev,
                              images360: [...(prev.images360 || []), url],
                            })),
                          'product-360'
                        )
                      }
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(productForm.images360 || []).map((img, idx) => (
                    <div
                      key={`360-${img}-${idx}`}
                      className="relative w-20 h-16 rounded-xl overflow-hidden border border-eco-300"
                    >
                      <img
                        src={resolveMediaUrl(img)}
                        alt={`Angle ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0.5 left-0.5 bg-navy-900/80 text-white text-[9px] px-1 rounded">
                        #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setProductForm((prev) => ({
                            ...prev,
                            images360: prev.images360.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Variants Editor (for multi-battery models like Warivo) */}
              {productForm.variants.length > 0 && (
                <div className="pt-2 border-t border-slate-200">
                  <span className="block text-xs font-bold uppercase text-slate-500 mb-2">
                    Battery Configurations & Variant Prices
                  </span>
                  <div className="space-y-2">
                    {productForm.variants.map((v, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                        <input
                          type="text"
                          value={v.label}
                          onChange={(e) => {
                            const copy = [...productForm.variants];
                            copy[idx] = { ...copy[idx], label: e.target.value };
                            setProductForm({ ...productForm, variants: copy });
                          }}
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={v.mileage}
                          placeholder="Range"
                          onChange={(e) => {
                            const copy = [...productForm.variants];
                            copy[idx] = { ...copy[idx], mileage: e.target.value };
                            setProductForm({ ...productForm, variants: copy });
                          }}
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="number"
                          value={v.price ?? ''}
                          placeholder="Price (₹)"
                          onChange={(e) => {
                            const copy = [...productForm.variants];
                            copy[idx] = { ...copy[idx], price: e.target.value };
                            setProductForm({ ...productForm, variants: copy });
                          }}
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                        />
                        <span className="text-xs text-slate-500">{v.batteryType}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-900 text-white text-sm font-semibold px-5 py-2.5"
                >
                  {savingProduct && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Scooter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

