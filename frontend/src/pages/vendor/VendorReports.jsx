import { useState, useEffect } from 'react';
import { getVendorOrdersAPI, getVendorSubscriptionsAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import DashboardCard from '../../components/DashboardCard';
import { BarChart3, TrendingUp, Users, ShoppingBag } from 'lucide-react';

const VendorReports = () => {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [subs, setSubs] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [ordersRes, subsRes] = await Promise.all([getVendorOrdersAPI({ limit: 100 }), getVendorSubscriptionsAPI()]);
        setOrders(ordersRes.data.data || []);
        setSubs(subsRes.data.data || []);
      } catch (e) {}
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner />;

  const totalRevenue = orders.reduce((sum, o) => sum + (o.price || 0), 0);
  const delivered = orders.filter(o => o.status === 'Delivered').length;
  const activeSubs = subs.filter(s => s.status === 'Active').length;

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Reports & Analytics</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <DashboardCard title="Total Orders" value={orders.length} icon={ShoppingBag} color="primary" />
        <DashboardCard title="Delivered" value={delivered} icon={BarChart3} color="blue" />
        <DashboardCard title="Active Subs" value={activeSubs} icon={Users} color="amber" />
        <DashboardCard title="Revenue" value={`₹${totalRevenue}`} icon={TrendingUp} color="purple" />
      </div>

      <div className="card p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Order Summary by Status</h3>
        <div className="space-y-3">
          {['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'].map(status => {
            const count = orders.filter(o => o.status === status).length;
            const pct = orders.length > 0 ? (count / orders.length) * 100 : 0;
            return (
              <div key={status} className="flex items-center gap-3">
                <span className="text-sm text-slate-600 w-24">{status}</span>
                <div className="flex-1 bg-slate-100 rounded-full h-5"><div className="bg-primary-500 h-5 rounded-full transition-all" style={{ width: `${pct}%` }} /></div>
                <span className="text-sm font-medium text-slate-700 w-10 text-right">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default VendorReports;
