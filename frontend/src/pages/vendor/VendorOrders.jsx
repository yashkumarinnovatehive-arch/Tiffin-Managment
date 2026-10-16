import { useState, useEffect } from 'react';
import { getVendorOrdersAPI, updateOrderStatusAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { ShoppingBag, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const VendorOrders = () => {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [statusFilter, setStatusFilter] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (date) params.date = date;
      if (statusFilter) params.status = statusFilter;
      const { data } = await getVendorOrdersAPI(params);
      setOrders(data.data || []);
    } catch (e) { setOrders([]); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [date, statusFilter]);

  const handleStatus = async (id, status) => {
    try { await updateOrderStatusAPI(id, { status }); toast.success(`Order ${status.toLowerCase()}`); load(); }
    catch (e) { toast.error('Failed to update'); }
  };

  const statuses = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'];
  const statusColors = { Pending: 'badge-pending', Confirmed: 'bg-blue-100 text-blue-800', Preparing: 'bg-purple-100 text-purple-800', Ready: 'bg-cyan-100 text-cyan-800', Delivered: 'badge-active', Cancelled: 'badge-cancelled' };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">Today's Orders</h1><p className="text-slate-500 mt-1">{orders.length} orders</p></div>
        <div className="flex gap-3">
          <input type="date" className="input-field w-44" value={date} onChange={(e) => setDate(e.target.value)} />
          <select className="input-field w-36" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="">All</option>{statuses.map(s => <option key={s} value={s}>{s}</option>)}</select>
        </div>
      </div>

      {orders.length === 0 ? <EmptyState icon={ShoppingBag} title="No orders" description="Orders will appear here" /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 border-b border-slate-200"><th className="text-left py-3 px-4 font-medium text-slate-600">Employee</th><th className="text-left py-3 px-4 font-medium text-slate-600">Meal</th><th className="text-left py-3 px-4 font-medium text-slate-600">Items</th><th className="text-left py-3 px-4 font-medium text-slate-600">Qty</th><th className="text-left py-3 px-4 font-medium text-slate-600">Amount</th><th className="text-left py-3 px-4 font-medium text-slate-600">Status</th><th className="text-left py-3 px-4 font-medium text-slate-600">Action</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4"><p className="font-medium text-slate-900">{o.employeeId?.name || 'N/A'}</p><p className="text-xs text-slate-500">{o.employeeId?.email}</p></td>
                    <td className="py-3 px-4 text-slate-600">{o.mealType}</td>
                    <td className="py-3 px-4 text-slate-500 max-w-32 truncate">{o.items?.join(', ') || '-'}</td>
                    <td className="py-3 px-4 text-slate-600">{o.quantity}</td>
                    <td className="py-3 px-4 font-semibold">₹{o.price}</td>
                    <td className="py-3 px-4"><span className={`badge ${statusColors[o.status]}`}>{o.status}</span></td>
                    <td className="py-3 px-4">
                      {o.status !== 'Delivered' && o.status !== 'Cancelled' && (
                        <select className="input-field py-1 text-xs w-28" value={o.status} onChange={(e) => handleStatus(o._id, e.target.value)}>
                          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      )}
                    </td>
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

export default VendorOrders;
