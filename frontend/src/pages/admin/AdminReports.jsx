import { useState, useEffect } from 'react';
import { getDashboardStatsAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import DashboardCard from '../../components/DashboardCard';
import { BarChart3, TrendingUp, Users, Store, ShoppingBag, CalendarCheck } from 'lucide-react';

const AdminReports = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const load = async () => {
      try { const { data } = await getDashboardStatsAPI(); setStats(data.data); } catch (e) {}
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">System Reports</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <DashboardCard title="Total Employees" value={stats?.totalEmployees || 0} icon={Users} color="primary" />
        <DashboardCard title="Total Vendors" value={stats?.totalVendors || 0} icon={Store} color="blue" />
        <DashboardCard title="Active Subscriptions" value={stats?.activeSubscriptions || 0} icon={CalendarCheck} color="amber" />
        <DashboardCard title="Today's Orders" value={stats?.todaysOrders || 0} icon={ShoppingBag} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Meals Today</h3>
          {stats?.todaysMeals?.length > 0 ? (
            <div className="space-y-3">{stats.todaysMeals.map(m => (
              <div key={m._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="font-medium text-slate-700">{m._id}</span>
                <span className="text-2xl font-bold text-primary-600">{m.count}</span>
              </div>
            ))}</div>
          ) : <p className="text-slate-500">No data</p>}
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Monthly Revenue</h3>
          {stats?.monthlyOrders?.length > 0 ? (
            <div className="space-y-2">{stats.monthlyOrders.slice(-10).map(d => (
              <div key={d._id} className="flex items-center gap-3">
                <span className="text-sm text-slate-500 w-12">Day {d._id}</span>
                <div className="flex-1 bg-slate-100 rounded-full h-5">
                  <div className="bg-primary-500 h-5 rounded-full" style={{ width: `${Math.min((d.revenue / Math.max(...stats.monthlyOrders.map(x => x.revenue), 1)) * 100, 100)}%` }} />
                </div>
                <span className="text-sm font-medium text-slate-600 w-16 text-right">₹{d.revenue}</span>
              </div>
            ))}</div>
          ) : <p className="text-slate-500">No data</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
