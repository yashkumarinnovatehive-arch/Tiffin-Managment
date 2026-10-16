import { useState, useEffect } from 'react';
import { getMyOrdersAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { ShoppingBag, Calendar, Filter } from 'lucide-react';

const Orders = () => {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [status, setStatus] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 15 };
        if (status) params.status = status;
        const { data } = await getMyOrdersAPI(params);
        setOrders(data.data || []);
        setPagination(data.pagination || {});
      } catch (e) { setOrders([]); }
      setLoading(false);
    };
    load();
  }, [page, status]);

  const statusColors = { Pending: 'badge-pending', Confirmed: 'bg-blue-100 text-blue-800', Preparing: 'bg-purple-100 text-purple-800', Ready: 'bg-cyan-100 text-cyan-800', Delivered: 'badge-active', Cancelled: 'badge-cancelled' };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">My Orders</h1><p className="text-slate-500 mt-1">Track your meal orders</p></div>
        <select className="input-field w-40" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="Pending">Pending</option><option value="Confirmed">Confirmed</option><option value="Preparing">Preparing</option><option value="Ready">Ready</option><option value="Delivered">Delivered</option><option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : orders.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="No orders found" description="Your meal orders will appear here" />
      ) : (
        <>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 border-b border-slate-200"><th className="text-left py-3 px-4 font-medium text-slate-600">Date</th><th className="text-left py-3 px-4 font-medium text-slate-600">Meal</th><th className="text-left py-3 px-4 font-medium text-slate-600">Vendor</th><th className="text-left py-3 px-4 font-medium text-slate-600">Items</th><th className="text-left py-3 px-4 font-medium text-slate-600">Amount</th><th className="text-left py-3 px-4 font-medium text-slate-600">Status</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 text-slate-900 font-medium">{new Date(o.date).toLocaleDateString()}</td>
                      <td className="py-3 px-4 text-slate-600">{o.mealType}</td>
                      <td className="py-3 px-4 text-slate-600">{o.vendorId?.vendorName || 'N/A'}</td>
                      <td className="py-3 px-4 text-slate-500 max-w-48 truncate">{o.items?.join(', ') || '-'}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">₹{o.price}</td>
                      <td className="py-3 px-4"><span className={`badge ${statusColors[o.status] || 'badge-pending'}`}>{o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-sm">Previous</button>
              <span className="text-sm text-slate-500">Page {page} of {pagination.pages}</span>
              <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page >= pagination.pages} className="btn-secondary text-sm">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Orders;
