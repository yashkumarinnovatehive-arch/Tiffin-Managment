import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Shared Pages
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import MenuPage from './pages/Menu';
import Vendors from './pages/Vendors';
import Subscription from './pages/Subscription';
import Orders from './pages/Orders';
import Headcount from './pages/Headcount';
import Notifications from './pages/Notifications';

// Vendor Pages
import VendorMenus from './pages/vendor/VendorMenus';
import VendorOrders from './pages/vendor/VendorOrders';
import VendorSubscriptions from './pages/vendor/VendorSubscriptions';
import VendorHeadcount from './pages/vendor/VendorHeadcount';
import VendorReports from './pages/vendor/VendorReports';

// Admin Pages
import AdminUsers from './pages/admin/AdminUsers';
import AdminVendors from './pages/admin/AdminVendors';
import AdminOffices from './pages/admin/AdminOffices';
import AdminSubscriptions from './pages/admin/AdminSubscriptions';
import AdminOrders from './pages/admin/AdminOrders';
import AdminReports from './pages/admin/AdminReports';

const App = () => {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Show loading spinner while checking stored auth token
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner text="Loading Reservo..." />
      </div>
    );
  }

  // Public layout (no sidebar) — redirect logged-in users to dashboard
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // Authenticated layout
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} sidebarOpen={sidebarOpen} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="pt-16 lg:pl-64 transition-all duration-300">
        <div className="p-4 lg:p-6 max-w-7xl mx-auto">
          <Routes>
            {/* Shared Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

            {/* Employee Routes */}
            <Route path="/menu" element={<ProtectedRoute><MenuPage /></ProtectedRoute>} />
            <Route path="/vendors" element={<ProtectedRoute><Vendors /></ProtectedRoute>} />
            <Route path="/subscription" element={<ProtectedRoute roles={['Employee']}><Subscription /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute roles={['Employee']}><Orders /></ProtectedRoute>} />
            <Route path="/headcount" element={<ProtectedRoute><Headcount /></ProtectedRoute>} />

            {/* Vendor Routes */}
            <Route path="/vendor/menus" element={<ProtectedRoute roles={['Vendor']}><VendorMenus /></ProtectedRoute>} />
            <Route path="/vendor/orders" element={<ProtectedRoute roles={['Vendor']}><VendorOrders /></ProtectedRoute>} />
            <Route path="/vendor/subscriptions" element={<ProtectedRoute roles={['Vendor']}><VendorSubscriptions /></ProtectedRoute>} />
            <Route path="/vendor/headcount" element={<ProtectedRoute roles={['Vendor']}><VendorHeadcount /></ProtectedRoute>} />
            <Route path="/vendor/reports" element={<ProtectedRoute roles={['Vendor']}><VendorReports /></ProtectedRoute>} />

            {/* Admin Routes */}
            <Route path="/admin/users" element={<ProtectedRoute roles={['Admin']}><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/vendors" element={<ProtectedRoute roles={['Admin']}><AdminVendors /></ProtectedRoute>} />
            <Route path="/admin/offices" element={<ProtectedRoute roles={['Admin']}><AdminOffices /></ProtectedRoute>} />
            <Route path="/admin/subscriptions" element={<ProtectedRoute roles={['Admin']}><AdminSubscriptions /></ProtectedRoute>} />
            <Route path="/admin/orders" element={<ProtectedRoute roles={['Admin']}><AdminOrders /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute roles={['Admin']}><AdminReports /></ProtectedRoute>} />

            {/* Fallback */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Navigate to="/dashboard" replace />} />
            <Route path="/register" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default App;
