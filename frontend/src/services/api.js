import axios from 'axios';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL: API_BASE ? `${API_BASE}/api` : '/api',
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('nim_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const MEDIA_VERSION = typeof __MEDIA_VERSION__ !== 'undefined' ? __MEDIA_VERSION__ : '1';

export function resolveMediaUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  if (path.startsWith('/uploads/') && API_BASE) {
    return `${API_BASE}${path}`;
  }
  if (path.startsWith('/images/')) {
    const sep = path.includes('?') ? '&' : '?';
    return `${path}${sep}v=${MEDIA_VERSION}`;
  }
  return path;
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export const api = {
  // Public
  getBrands: (includeInactive = false) =>
    apiClient.get('/brands', { params: includeInactive ? { includeInactive: true } : {} }),
  getBrand: (idOrSlug) => apiClient.get(`/brands/${idOrSlug}`),
  getProducts: (params = {}) => apiClient.get('/products', { params }),
  getProductsByBrand: (brandIdOrSlug, params = {}) =>
    apiClient.get(`/products/brand/${brandIdOrSlug}`, { params }),
  getProduct: (idOrSlug) => apiClient.get(`/products/${idOrSlug}`),
  getShowroom: () => apiClient.get('/showroom'),
  submitEnquiry: (payload) => apiClient.post('/enquiries', payload),

  // Admin Auth
  adminLogin: (credentials) => apiClient.post('/admin/login', credentials),
  adminProfile: () => apiClient.get('/admin/me'),

  // Admin Brands
  createBrand: (payload) => apiClient.post('/brands', payload),
  updateBrand: (id, payload) => apiClient.put(`/brands/${id}`, payload),
  deleteBrand: (id) => apiClient.delete(`/brands/${id}`),

  // Admin Products
  createProduct: (payload) => apiClient.post('/products', payload),
  updateProduct: (id, payload) => apiClient.put(`/products/${id}`, payload),
  deleteProduct: (id) => apiClient.delete(`/products/${id}`),

  // Admin Showroom
  updateShowroom: (payload) => apiClient.put('/showroom', payload),

  // Admin Enquiries
  getEnquiries: () => apiClient.get('/enquiries'),
  updateEnquiryStatus: (id, status) => apiClient.put(`/enquiries/${id}`, { status }),

  // Admin Image Upload
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiClient.post('/uploads', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

