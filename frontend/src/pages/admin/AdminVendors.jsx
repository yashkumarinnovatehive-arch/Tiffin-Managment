import { useState, useEffect } from 'react';
import { getAllVendorsAdminAPI, approveVendorAPI, deleteVendorAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { Store, Search, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminVendors = () => {
  const [loading, setLoading] = useState(true);
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (approvalFilter !== '') params.isApproved = approvalFilter;
      const { data } = await getAllVendorsAdminAPI(params);
      setVendors(data.data || []);
    } catch (e) { setVendors([]); }
    setLoading(false);
  };

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [search, approvalFilter]);

  const handleApprove = async (id, isApproved) => {
    try { await approveVendorAPI(id, { isApproved }); toast.success(isApproved ? 'Vendor approved' : 'Vendor rejected'); load(); }
    catch (e) { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vendor?')) return;
    try { await deleteVendorAPI(id); toast.success('Deleted'); load(); } catch (e) { toast.error('Failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">Vendor Management</h1><p className="text-slate-500 mt-1">Approve, manage, and review vendors</p></div>
        <div className="flex gap-3">
          <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input className="input-field pl-10 w-56" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          <select className="input-field w-36" value={approvalFilter} onChange={(e) => setApprovalFilter(e.target.value)}><option value="">All</option><option value="true">Approved</option><option value="false">Pending</option></select>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : vendors.length === 0 ? <EmptyState icon={Store} title="No vendors found" /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {vendors.map(v => (
            <div key={v._id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <div><h3 className="font-semibold text-slate-900">{v.vendorName}</h3><p className="text-sm text-slate-500">{v.ownerName}</p></div>
                <span className={`badge ${v.isApproved ? 'badge-active' : 'badge-paused'}`}>{v.isApproved ? 'Approved' : 'Pending'}</span>
              </div>
              <div className="space-y-1 text-sm text-slate-600 mb-4">
                <p>{v.email}</p><p>{v.phone}</p><p className="text-xs text-slate-400">{v.address}</p>
              </div>
              <div className="flex gap-2 pt-3 border-t border-slate-100">
                {!v.isApproved ? (
                  <button onClick={() => handleApprove(v._id, true)} className="btn-primary text-xs flex-1 flex items-center justify-center gap-1"><CheckCircle className="w-3.5 h-3.5" /> Approve</button>
                ) : (
                  <button onClick={() => handleApprove(v._id, false)} className="btn-secondary text-xs flex-1 flex items-center justify-center gap-1"><XCircle className="w-3.5 h-3.5" /> Revoke</button>
                )}
                <button onClick={() => handleDelete(v._id)} className="btn-danger text-xs px-3"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminVendors;
