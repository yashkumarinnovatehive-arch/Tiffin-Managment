import { useState, useEffect } from 'react';
import { getAllUsersAPI, toggleUserStatusAPI, deleteUserAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { Users, Search, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const { data } = await getAllUsersAPI(params);
      setUsers(data.data || []); setPagination(data.pagination || {});
    } catch (e) { setUsers([]); }
    setLoading(false);
  };

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [page, search, roleFilter]);

  const handleToggle = async (id) => {
    try { await toggleUserStatusAPI(id); toast.success('Status updated'); load(); } catch (e) { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try { await deleteUserAPI(id); toast.success('Deleted'); load(); } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">User Management</h1><p className="text-slate-500 mt-1">{pagination.total || 0} total users</p></div>
        <div className="flex gap-3">
          <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input className="input-field pl-10 w-56" placeholder="Search users..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div>
          <select className="input-field w-36" value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}><option value="">All Roles</option><option value="Employee">Employee</option><option value="Vendor">Vendor</option><option value="Admin">Admin</option></select>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : users.length === 0 ? <EmptyState icon={Users} title="No users found" /> : (
        <>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 border-b border-slate-200"><th className="text-left py-3 px-4 font-medium text-slate-600">Name</th><th className="text-left py-3 px-4 font-medium text-slate-600">Email</th><th className="text-left py-3 px-4 font-medium text-slate-600">Phone</th><th className="text-left py-3 px-4 font-medium text-slate-600">Role</th><th className="text-left py-3 px-4 font-medium text-slate-600">Office</th><th className="text-left py-3 px-4 font-medium text-slate-600">Status</th><th className="text-left py-3 px-4 font-medium text-slate-600">Actions</th></tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4 font-medium text-slate-900">{u.name}</td>
                      <td className="py-3 px-4 text-slate-600">{u.email}</td>
                      <td className="py-3 px-4 text-slate-600">{u.phone}</td>
                      <td className="py-3 px-4"><span className={`badge ${u.role === 'Admin' ? 'bg-purple-100 text-purple-800' : u.role === 'Vendor' ? 'bg-blue-100 text-blue-800' : 'badge-active'}`}>{u.role}</span></td>
                      <td className="py-3 px-4 text-slate-500 text-xs">{u.office?.officeName || '-'}</td>
                      <td className="py-3 px-4"><span className={`badge ${u.isActive ? 'badge-active' : 'badge-cancelled'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1">
                          <button onClick={() => handleToggle(u._id)} className="p-1.5 hover:bg-slate-100 rounded-lg" title="Toggle status">{u.isActive ? <ToggleRight className="w-4 h-4 text-primary-600" /> : <ToggleLeft className="w-4 h-4 text-slate-400" />}</button>
                          {u.role !== 'Admin' && <button onClick={() => handleDelete(u._id)} className="p-1.5 hover:bg-red-50 rounded-lg" title="Delete"><Trash2 className="w-4 h-4 text-red-400" /></button>}
                        </div>
                      </td>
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

export default AdminUsers;
