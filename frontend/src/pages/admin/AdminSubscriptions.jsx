import { useState, useEffect } from 'react';
import { getAllSubscriptionsAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { CalendarCheck } from 'lucide-react';

const AdminSubscriptions = () => {
  const [loading, setLoading] = useState(true);
  const [subs, setSubs] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [status, setStatus] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 20 };
        if (status) params.status = status;
        const { data } = await getAllSubscriptionsAPI(params);
        setSubs(data.data || []); setPagination(data.pagination || {});
      } catch (e) { setSubs([]); }
      setLoading(false);
    };
    load();
  }, [page, status]);

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">All Subscriptions</h1><p className="text-slate-500 mt-1">{pagination.total || 0} total</p></div>
        <select className="input-field w-36" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All</option><option>Active</option><option>Paused</option><option>Cancelled</option><option>Expired</option></select>
      </div>
      {loading ? <LoadingSpinner /> : subs.length === 0 ? <EmptyState icon={CalendarCheck} title="No subscriptions" /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 border-b"><th className="text-left py-3 px-4 font-medium text-slate-600">Employee</th><th className="text-left py-3 px-4 font-medium text-slate-600">Vendor</th><th className="text-left py-3 px-4 font-medium text-slate-600">Plan</th><th className="text-left py-3 px-4 font-medium text-slate-600">Meal</th><th className="text-left py-3 px-4 font-medium text-slate-600">Period</th><th className="text-left py-3 px-4 font-medium text-slate-600">Price</th><th className="text-left py-3 px-4 font-medium text-slate-600">Status</th></tr></thead>
              <tbody>{subs.map(s => (
                <tr key={s._id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4 font-medium">{s.employeeId?.name || 'N/A'}</td>
                  <td className="py-3 px-4 text-slate-600">{s.vendorId?.vendorName || 'N/A'}</td>
                  <td className="py-3 px-4 text-slate-700">{s.planName}</td>
                  <td className="py-3 px-4 text-slate-600">{s.mealType}</td>
                  <td className="py-3 px-4 text-slate-500 text-xs">{new Date(s.startDate).toLocaleDateString()} – {new Date(s.endDate).toLocaleDateString()}</td>
                  <td className="py-3 px-4 font-semibold">₹{s.price}</td>
                  <td className="py-3 px-4"><span className={`badge ${s.status === 'Active' ? 'badge-active' : s.status === 'Paused' ? 'badge-paused' : s.status === 'Cancelled' ? 'badge-cancelled' : 'badge-expired'}`}>{s.status}</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}
      {pagination.pages > 1 && <div className="flex items-center justify-center gap-2 mt-6"><button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-sm">Previous</button><span className="text-sm text-slate-500">Page {page} of {pagination.pages}</span><button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page >= pagination.pages} className="btn-secondary text-sm">Next</button></div>}
    </div>
  );
};

export default AdminSubscriptions;
