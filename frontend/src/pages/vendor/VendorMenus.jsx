import { useState, useEffect } from 'react';
import { getMyMenusAPI, createMenuAPI, updateMenuAPI, deleteMenuAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import { UtensilsCrossed, Plus, Edit2, Trash2, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const VendorMenus = () => {
  const [loading, setLoading] = useState(true);
  const [menus, setMenus] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], mealType: 'Lunch', items: '', price: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [dateFilter, setDateFilter] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dateFilter) params.date = dateFilter;
      const { data } = await getMyMenusAPI(params);
      setMenus(data.data || []);
    } catch (e) { setMenus([]); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [dateFilter]);

  const openCreate = () => { setEditId(null); setForm({ date: new Date().toISOString().split('T')[0], mealType: 'Lunch', items: '', price: '', description: '' }); setShowModal(true); };
  const openEdit = (m) => { setEditId(m._id); setForm({ date: new Date(m.date).toISOString().split('T')[0], mealType: m.mealType, items: m.items?.join(', ') || '', price: m.price, description: m.description || '' }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.items || !form.price) { toast.error('Items and price required'); return; }
    setSaving(true);
    try {
      const payload = { ...form, items: form.items.split(',').map(i => i.trim()).filter(Boolean), price: Number(form.price) };
      if (editId) { await updateMenuAPI(editId, payload); toast.success('Menu updated'); }
      else { await createMenuAPI(payload); toast.success('Menu created'); }
      setShowModal(false); load();
    } catch (error) { toast.error(error.response?.data?.message || 'Failed'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this menu?')) return;
    try { await deleteMenuAPI(id); toast.success('Deleted'); load(); } catch (e) { toast.error('Failed'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">Menu Management</h1><p className="text-slate-500 mt-1">Create and manage your daily menus</p></div>
        <div className="flex gap-3">
          <input type="date" className="input-field w-44" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
          <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> Add Menu</button>
        </div>
      </div>

      {menus.length === 0 ? (
        <EmptyState icon={UtensilsCrossed} title="No menus created" description="Add your first menu to start receiving orders" action={openCreate} actionLabel="Create Menu" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {menus.map((m) => (
            <div key={m._id} className="card overflow-hidden">
              <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-5 py-3 flex items-center justify-between">
                <div><span className="text-white font-semibold">{m.mealType}</span><p className="text-primary-100 text-xs">{new Date(m.date).toLocaleDateString()}</p></div>
                <span className="bg-white/20 text-white text-sm font-bold px-3 py-1 rounded-full">₹{m.price}</span>
              </div>
              <div className="p-5">
                <div className="space-y-1.5 mb-3">{m.items?.map((item, i) => <p key={i} className="text-sm text-slate-700">• {item}</p>)}</div>
                {m.description && <p className="text-xs text-slate-400 mb-3">{m.description}</p>}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className={`badge ${m.isAvailable ? 'badge-active' : 'badge-cancelled'}`}>{m.isAvailable ? 'Available' : 'Unavailable'}</span>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(m)} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"><Edit2 className="w-4 h-4 text-slate-500" /></button>
                    <button onClick={() => handleDelete(m._id)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4 text-red-400" /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit Menu' : 'Create Menu'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Date</label><input type="date" className="input-field" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Meal Type</label><select className="input-field" value={form.mealType} onChange={(e) => setForm({ ...form, mealType: e.target.value })}><option>Breakfast</option><option>Lunch</option><option>Dinner</option></select></div>
          </div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Items (comma separated) *</label><textarea className="input-field" rows={3} placeholder="Dal, Rice, Chapati, Paneer Sabji, Salad" value={form.items} onChange={(e) => setForm({ ...form, items: e.target.value })} required /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Price (₹) *</label><input type="number" className="input-field" placeholder="90" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Description</label><input className="input-field" placeholder="Special today's menu" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editId ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default VendorMenus;
