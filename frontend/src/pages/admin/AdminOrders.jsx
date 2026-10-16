import { useState, useEffect } from 'react';
import { getAllOrdersAPI, updateOrderStatusAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminOrders = () => {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (status) params.status = status;
      if (date) params.date = date;
      const { data } = await getAllOrdersAPI(params);
      setOrders(data.data || []); setPagination(data.pagination || {});
    } catch (e) { setOrders([]); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [page, status, date]);

  const handleStatus = async (id, newStatus) => {
    try { await updateOrderStatusAPI(id, { status: newStatus }); toast.success('Updated'); load(); }
    catch (e) { toast.error('Failed'); }
  };

  const statuses = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'];
  const statusColors = { Pending: 'badge-pending', Confirmed: 'bg-blue-100 text-blue-800', Preparing: 'bg-purple-100 text-purple-800', Ready: 'bg-cyan-100 text-cyan-800', Delivered: 'badge-active', Cancelled: 'badge-cancelled' };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">All Orders</h1><p className="text-slate-500 mt-1">{pagination.total || 0} total</p></div>
        <div className="flex gap-3">
          <input type="date" className="input-field w-44" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }} />
          <select className="input-field w-36" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All</option>{statuses.map(s => <option key={s}>{s}</option>)}</select>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : orders.length === 0 ? <EmptyState icon={ShoppingBag} title="No orders" /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 border-b"><th className="text-left py-3 px-4 font-medium text-slate-600">Date</th><th className="text-left py-3 px-4 font-medium text-slate-600">Employee</th><th className="text-left py-3 px-4 font-medium text-slate-600">Vendor</th><th className="text-left py-3 px-4 font-medium text-slate-600">Meal</th><th className="text-left py-3 px-4 font-medium text-slate-600">Amount</th><th className="text-left py-3 px-4 font-medium text-slate-600">Status</th><th className="text-left py-3 px-4 font-medium text-slate-600">Action</th></tr></thead>
              <tbody>{orders.map(o => (
                <tr key={o._id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4 text-slate-700">{new Date(o.date).toLocaleDateString()}</td>
                  <td className="py-3 px-4 font-medium">{o.employeeId?.name || 'N/A'}</td>
                  <td className="py-3 px-4 text-slate-600">{o.vendorId?.vendorName || 'N/A'}</td>
                  <td className="py-3 px-4 text-slate-600">{o.mealType}</td>
                  <td className="py-3 px-4 font-semibold">₹{o.price}</td>
                  <td className="py-3 px-4"><span className={`badge ${statusColors[o.status]}`}>{o.status}</span></td>
                  <td className="py-3 px-4">{o.status !== 'Delivered' && o.status !== 'Cancelled' && <select className="input-field py-1 text-xs w-28" value={o.status} onChange={(e) => handleStatus(o._id, e.target.value)}>{statuses.map(s => <option key={s}>{s}</option>)}</select>}</td>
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

export default AdminOrders;
