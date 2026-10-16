import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMySubscriptionsAPI, getMyOrdersAPI, getMenusAPI, getDashboardStatsAPI, getVendorOrdersAPI, getVendorSubscriptionsAPI, getMyVendorProfileAPI } from '../services/api';
import DashboardCard from '../components/DashboardCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { CalendarCheck, ShoppingBag, UtensilsCrossed, Users, Store, Clock, TrendingUp, ChefHat, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();

  if (user?.role === 'Admin') return <AdminDashboard />;
  if (user?.role === 'Vendor') return <VendorDashboard />;
  return <EmployeeDashboard />;
};

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [subs, setSubs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [menus, setMenus] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const [subsRes, ordersRes, menusRes] = await Promise.all([
          getMySubscriptionsAPI().catch(() => ({ data: { data: [] } })),
          getMyOrdersAPI({ limit: 5 }).catch(() => ({ data: { data: [] } })),
          getMenusAPI({ date: today }).catch(() => ({ data: { data: [] } })),
        ]);
        setSubs(subsRes.data.data || []);
        setOrders(ordersRes.data.data || []);
        setMenus(menusRes.data.data || []);
      } catch (e) { toast.error('Failed to load dashboard'); }
      setLoading(false);
    };
    load();
  }, []);

  const activeSub = subs.find(s => s.status === 'Active');

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-slate-500 mt-1">Here's what's happening with your meals today</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <DashboardCard title="Active Subscription" value={activeSub ? activeSub.planName : 'None'} icon={CalendarCheck} color="primary" subtitle={activeSub ? `${activeSub.vendorId?.vendorName || 'Vendor'}` : 'Subscribe to get started'} />
        <DashboardCard title="Today's Menu" value={menus.length > 0 ? `${menus.length} available` : 'No menu'} icon={UtensilsCrossed} color="blue" subtitle={menus.length > 0 ? menus[0]?.mealType : 'Check back later'} />
        <DashboardCard title="Recent Orders" value={orders.length} icon={ShoppingBag} color="amber" subtitle="This month" />
        <DashboardCard title="Subscription Status" value={activeSub?.status || 'Inactive'} icon={activeSub ? CheckCircle2 : AlertCircle} color={activeSub ? 'primary' : 'red'} subtitle={activeSub ? `Expires: ${new Date(activeSub.endDate).toLocaleDateString()}` : 'No active plan'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Menu Preview */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2"><UtensilsCrossed className="w-5 h-5 text-primary-600" /> Today's Menu</h3>
          {menus.length === 0 ? (
            <EmptyState title="No menu available today" description="Check back later or browse vendors" />
          ) : (
            <div className="space-y-3">
              {menus.slice(0, 3).map((menu) => (
                <div key={menu._id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className="p-2 bg-primary-100 rounded-lg"><ChefHat className="w-4 h-4 text-primary-600" /></div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-slate-900">{menu.mealType}</p>
                      <span className="text-sm font-semibold text-primary-600">₹{menu.price}</span>
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">{menu.items?.join(', ')}</p>
                    <p className="text-xs text-slate-400 mt-1">{menu.vendorId?.vendorName}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2"><ShoppingBag className="w-5 h-5 text-amber-600" /> Recent Orders</h3>
          {orders.length === 0 ? (
            <EmptyState title="No orders yet" description="Place your first order from the menu" />
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 5).map((order) => (
                <div key={order._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900 text-sm">{order.mealType} - {new Date(order.date).toLocaleDateString()}</p>
                    <p className="text-xs text-slate-500">{order.vendorId?.vendorName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">₹{order.price}</p>
                    <span className={`badge ${order.status === 'Delivered' ? 'badge-active' : order.status === 'Cancelled' ? 'badge-cancelled' : 'badge-pending'}`}>{order.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const VendorDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [subs, setSubs] = useState([]);
  const [vendor, setVendor] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const [ordersRes, subsRes, vendorRes] = await Promise.all([
          getVendorOrdersAPI({ date: today }).catch(() => ({ data: { data: [] } })),
          getVendorSubscriptionsAPI().catch(() => ({ data: { data: [] } })),
          getMyVendorProfileAPI().catch(() => ({ data: { data: null } })),
        ]);
        setOrders(ordersRes.data.data || []);
        setSubs(subsRes.data.data || []);
        setVendor(vendorRes.data.data);
      } catch (e) { toast.error('Failed to load dashboard'); }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner text="Loading vendor dashboard..." />;

  const breakfastCount = orders.filter(o => o.mealType === 'Breakfast').length;
  const lunchCount = orders.filter(o => o.mealType === 'Lunch').length;
  const dinnerCount = orders.filter(o => o.mealType === 'Dinner').length;
  const activeSubs = subs.filter(s => s.status === 'Active').length;
  const pendingOrders = orders.filter(o => o.status === 'Pending').length;
  const completedOrders = orders.filter(o => o.status === 'Delivered').length;
  const revenue = orders.reduce((sum, o) => sum + (o.price || 0), 0);

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Vendor Dashboard 🍽️</h1>
        <p className="text-slate-500 mt-1">{vendor?.vendorName || user?.name} — {vendor?.isApproved ? 'Approved' : 'Pending Approval'}</p>
      </div>

      {!vendor?.isApproved && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-800">Your vendor profile is pending admin approval. Some features may be restricted.</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <DashboardCard title="Today's Total Meals" value={orders.length} icon={UtensilsCrossed} color="primary" />
        <DashboardCard title="Active Subscriptions" value={activeSubs} icon={CalendarCheck} color="blue" />
        <DashboardCard title="Pending Orders" value={pendingOrders} icon={Clock} color="amber" />
        <DashboardCard title="Today's Revenue" value={`₹${revenue}`} icon={TrendingUp} color="purple" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="card p-5 text-center"><p className="text-sm text-slate-500 mb-1">Breakfast</p><p className="text-3xl font-bold text-amber-600">{breakfastCount}</p></div>
        <div className="card p-5 text-center"><p className="text-sm text-slate-500 mb-1">Lunch</p><p className="text-3xl font-bold text-primary-600">{lunchCount}</p></div>
        <div className="card p-5 text-center"><p className="text-sm text-slate-500 mb-1">Dinner</p><p className="text-3xl font-bold text-blue-600">{dinnerCount}</p></div>
      </div>

      <div className="card p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Today's Orders</h3>
        {orders.length === 0 ? <EmptyState title="No orders today" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-200"><th className="text-left py-3 px-3 font-medium text-slate-500">Employee</th><th className="text-left py-3 px-3 font-medium text-slate-500">Meal</th><th className="text-left py-3 px-3 font-medium text-slate-500">Amount</th><th className="text-left py-3 px-3 font-medium text-slate-500">Status</th></tr></thead>
              <tbody>
                {orders.slice(0, 10).map(o => (
                  <tr key={o._id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-3 font-medium text-slate-900">{o.employeeId?.name || 'N/A'}</td>
                    <td className="py-3 px-3 text-slate-600">{o.mealType}</td>
                    <td className="py-3 px-3 text-slate-600">₹{o.price}</td>
                    <td className="py-3 px-3"><span className={`badge ${o.status === 'Delivered' ? 'badge-active' : o.status === 'Cancelled' ? 'badge-cancelled' : 'badge-pending'}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getDashboardStatsAPI();
        setStats(data.data);
      } catch (e) { toast.error('Failed to load stats'); }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner text="Loading admin dashboard..." />;

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard 📊</h1>
        <p className="text-slate-500 mt-1">System overview and analytics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <DashboardCard title="Total Employees" value={stats?.totalEmployees || 0} icon={Users} color="primary" />
        <DashboardCard title="Total Vendors" value={stats?.totalVendors || 0} icon={Store} color="blue" />
        <DashboardCard title="Active Subs" value={stats?.activeSubscriptions || 0} icon={CalendarCheck} color="amber" />
        <DashboardCard title="Today's Orders" value={stats?.todaysOrders || 0} icon={ShoppingBag} color="purple" />
        <DashboardCard title="Pending Approvals" value={stats?.pendingApprovals || 0} icon={Clock} color="red" />
        <DashboardCard title="Total Offices" value={stats?.totalOffices || 0} icon={Store} color="slate" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Today's Meals by Type</h3>
          {stats?.todaysMeals?.length > 0 ? (
            <div className="space-y-3">
              {stats.todaysMeals.map(m => (
                <div key={m._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <span className="font-medium text-slate-700">{m._id}</span>
                  <span className="text-xl font-bold text-primary-600">{m.count}</span>
                </div>
              ))}
            </div>
          ) : <EmptyState title="No meals today" />}
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Monthly Orders Trend</h3>
          {stats?.monthlyOrders?.length > 0 ? (
            <div className="space-y-2">
              {stats.monthlyOrders.slice(-7).map(d => (
                <div key={d._id} className="flex items-center gap-3">
                  <span className="text-sm text-slate-500 w-16">Day {d._id}</span>
                  <div className="flex-1 bg-slate-100 rounded-full h-6">
                    <div className="bg-gradient-to-r from-primary-500 to-primary-400 h-6 rounded-full flex items-center justify-end px-2" style={{ width: `${Math.min((d.count / Math.max(...stats.monthlyOrders.map(x => x.count))) * 100, 100)}%` }}>
                      <span className="text-xs font-semibold text-white">{d.count}</span>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-slate-600 w-16 text-right">₹{d.revenue}</span>
                </div>
              ))}
            </div>
          ) : <EmptyState title="No data yet" />}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
