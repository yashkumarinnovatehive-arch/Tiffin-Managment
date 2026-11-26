import axios from 'axios';

const apiOrigin = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/+$/, '')
  : '';

const API = axios.create({
  baseURL: apiOrigin ? `${apiOrigin}/api` : '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('tiffin_user') || 'null');
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Handle token expiration globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('tiffin_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const registerAPI = (data) => API.post('/auth/register', data);
export const loginAPI = (data) => API.post('/auth/login', data);
export const getMeAPI = () => API.get('/auth/me');

// Users
export const getProfileAPI = () => API.get('/users/profile');
export const updateProfileAPI = (data) => API.put('/users/profile', data);
export const getAllUsersAPI = (params) => API.get('/users', { params });
export const toggleUserStatusAPI = (id) => API.put(`/users/${id}/toggle-status`);
export const deleteUserAPI = (id) => API.delete(`/users/${id}`);

// Vendors
export const getVendorsAPI = (params) => API.get('/vendors', { params });
export const getAllVendorsAdminAPI = (params) => API.get('/vendors/all', { params });
export const getVendorByIdAPI = (id) => API.get(`/vendors/${id}`);
export const getMyVendorProfileAPI = () => API.get('/vendors/me');
export const createVendorAPI = (data) => API.post('/vendors', data);
export const updateVendorAPI = (id, data) => API.put(`/vendors/${id}`, data);
export const approveVendorAPI = (id, data) => API.put(`/vendors/${id}/approve`, data);
export const deleteVendorAPI = (id) => API.delete(`/vendors/${id}`);

// Menus
export const getMenusAPI = (params) => API.get('/menus', { params });
export const getMyMenusAPI = (params) => API.get('/menus/my', { params });
export const getMenuByIdAPI = (id) => API.get(`/menus/${id}`);
export const createMenuAPI = (data) => API.post('/menus', data);
export const updateMenuAPI = (id, data) => API.put(`/menus/${id}`, data);
export const deleteMenuAPI = (id) => API.delete(`/menus/${id}`);

// Subscriptions
export const createSubscriptionAPI = (data) => API.post('/subscriptions', data);
export const getMySubscriptionsAPI = () => API.get('/subscriptions/my');
export const getSubscriptionByIdAPI = (id) => API.get(`/subscriptions/${id}`);
export const getVendorSubscriptionsAPI = () => API.get('/subscriptions/vendor');
export const getAllSubscriptionsAPI = (params) => API.get('/subscriptions/all', { params });
export const updateSubscriptionStatusAPI = (id, data) => API.put(`/subscriptions/${id}/status`, data);

// Orders
export const createOrderAPI = (data) => API.post('/orders', data);
export const getMyOrdersAPI = (params) => API.get('/orders/my', { params });
export const getVendorOrdersAPI = (params) => API.get('/orders/vendor', { params });
export const getAllOrdersAPI = (params) => API.get('/orders/all', { params });
export const updateOrderStatusAPI = (id, data) => API.put(`/orders/${id}/status`, data);

// Headcount
export const submitHeadcountAPI = (data) => API.post('/headcounts', data);
export const getDailyHeadcountAPI = (params) => API.get('/headcounts', { params });
export const getVendorHeadcountAPI = (params) => API.get('/headcounts/vendor', { params });
export const updateHeadcountAPI = (id, data) => API.put(`/headcounts/${id}`, data);

// Admin
export const getDashboardStatsAPI = () => API.get('/admin/dashboard');
export const getOfficesAPI = () => API.get('/admin/offices');
export const createOfficeAPI = (data) => API.post('/admin/offices', data);
export const updateOfficeAPI = (id, data) => API.put(`/admin/offices/${id}`, data);
export const deleteOfficeAPI = (id) => API.delete(`/admin/offices/${id}`);

// Notifications
export const getNotificationsAPI = (params) => API.get('/notifications', { params });
export const markAsReadAPI = (id) => API.put(`/notifications/${id}/read`);
export const markAllAsReadAPI = () => API.put('/notifications/read-all');
export const deleteNotificationAPI = (id) => API.delete(`/notifications/${id}`);

export default API;
