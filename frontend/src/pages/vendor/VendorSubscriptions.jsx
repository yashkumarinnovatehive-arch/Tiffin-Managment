import { useState, useEffect } from 'react';
import { getVendorSubscriptionsAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { CalendarCheck } from 'lucide-react';

const VendorSubscriptions = () => {
  const [loading, setLoading] = useState(true);
  const [subs, setSubs] = useState([]);

  useEffect(() => {
    const load = async () => {
      try { const { data } = await getVendorSubscriptionsAPI(); setSubs(data.data || []); } catch (e) { setSubs([]); }
      setLoading(false);
    };
    load();
  }, []);

  const active = subs.filter(s => s.status === 'Active').length;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      <div className="mb-6"><h1 className="text-2xl font-bold text-slate-900">Subscriptions</h1><p className="text-slate-500 mt-1">{active} active subscribers</p></div>

      {subs.length === 0 ? <EmptyState icon={CalendarCheck} title="No subscriptions" description="Employees will subscribe to your plans" /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 border-b border-slate-200"><th className="text-left py-3 px-4 font-medium text-slate-600">Employee</th><th className="text-left py-3 px-4 font-medium text-slate-600">Plan</th><th className="text-left py-3 px-4 font-medium text-slate-600">Meal</th><th className="text-left py-3 px-4 font-medium text-slate-600">Period</th><th className="text-left py-3 px-4 font-medium text-slate-600">Price</th><th className="text-left py-3 px-4 font-medium text-slate-600">Status</th></tr></thead>
              <tbody>
                {subs.map((s) => (
                  <tr key={s._id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4"><p className="font-medium text-slate-900">{s.employeeId?.name || 'N/A'}</p><p className="text-xs text-slate-500">{s.employeeId?.email}</p></td>
                    <td className="py-3 px-4 text-slate-700">{s.planName}</td>
                    <td className="py-3 px-4 text-slate-600">{s.mealType}</td>
                    <td className="py-3 px-4 text-slate-500 text-xs">{new Date(s.startDate).toLocaleDateString()} – {new Date(s.endDate).toLocaleDateString()}</td>
                    <td className="py-3 px-4 font-semibold">₹{s.price}</td>
                    <td className="py-3 px-4"><span className={`badge ${s.status === 'Active' ? 'badge-active' : s.status === 'Paused' ? 'badge-paused' : s.status === 'Cancelled' ? 'badge-cancelled' : 'badge-expired'}`}>{s.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorSubscriptions;
