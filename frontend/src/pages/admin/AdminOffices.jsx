import { useState, useEffect } from 'react';
import { getOfficesAPI, createOfficeAPI, updateOfficeAPI, deleteOfficeAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import { Building2, Plus, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminOffices = () => {
  const [loading, setLoading] = useState(true);
  const [offices, setOffices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ officeName: '', companyName: '', address: '', city: '', contactPerson: '', contactEmail: '', contactPhone: '', employeeCount: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try { const { data } = await getOfficesAPI(); setOffices(data.data || []); } catch (e) { setOffices([]); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditId(null); setForm({ officeName: '', companyName: '', address: '', city: '', contactPerson: '', contactEmail: '', contactPhone: '', employeeCount: '' }); setShowModal(true); };
  const openEdit = (o) => { setEditId(o._id); setForm({ officeName: o.officeName, companyName: o.companyName, address: o.address, city: o.city, contactPerson: o.contactPerson, contactEmail: o.contactEmail, contactPhone: o.contactPhone, employeeCount: o.employeeCount }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, employeeCount: Number(form.employeeCount) || 0 };
      if (editId) { await updateOfficeAPI(editId, payload); toast.success('Office updated'); }
      else { await createOfficeAPI(payload); toast.success('Office created'); }
      setShowModal(false); load();
    } catch (error) { toast.error(error.response?.data?.message || 'Failed'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this office?')) return;
    try { await deleteOfficeAPI(id); toast.success('Deleted'); load(); } catch (e) { toast.error('Failed'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">Office Management</h1><p className="text-slate-500 mt-1">{offices.length} offices</p></div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> Add Office</button>
      </div>

      {offices.length === 0 ? <EmptyState icon={Building2} title="No offices" description="Add your first office" action={openCreate} actionLabel="Add Office" /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {offices.map(o => (
            <div key={o._id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <div><h3 className="font-semibold text-slate-900">{o.officeName}</h3><p className="text-sm text-slate-500">{o.companyName}</p></div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(o)} className="p-1.5 hover:bg-slate-100 rounded-lg"><Edit2 className="w-4 h-4 text-slate-500" /></button>
                  <button onClick={() => handleDelete(o._id)} className="p-1.5 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4 text-red-400" /></button>
                </div>
              </div>
              <div className="space-y-1 text-sm text-slate-600">
                <p>📍 {o.city}</p><p>👤 {o.contactPerson}</p><p>📧 {o.contactEmail}</p><p>📞 {o.contactPhone}</p>
                <p className="font-medium">👥 {o.employeeCount} employees</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit Office' : 'Add Office'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Office Name *</label><input className="input-field" value={form.officeName} onChange={(e) => setForm({ ...form, officeName: e.target.value })} required /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Company Name *</label><input className="input-field" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required /></div>
          </div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Address *</label><input className="input-field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1">City *</label><input className="input-field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Employee Count</label><input type="number" className="input-field" value={form.employeeCount} onChange={(e) => setForm({ ...form, employeeCount: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Contact Person *</label><input className="input-field" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} required /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Contact Email *</label><input type="email" className="input-field" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} required /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Contact Phone *</label><input className="input-field" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} required /></div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editId ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminOffices;
