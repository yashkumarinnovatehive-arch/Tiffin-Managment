import { useState, useEffect } from 'react';
import { getMySubscriptionsAPI, getVendorsAPI, createSubscriptionAPI, updateSubscriptionStatusAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import { CalendarCheck, Plus, Pause, Play, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Subscription = () => {
  const [loading, setLoading] = useState(true);
  const [subs, setSubs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [vendors, setVendors] = useState([]);
  const [form, setForm] = useState({ vendorId: '', planName: '', mealType: 'Lunch', startDate: '', endDate: '', price: '', preferences: '' });
  const [creating, setCreating] = useState(false);

  const loadSubs = async () => {
    try {
      const { data } = await getMySubscriptionsAPI();
      setSubs(data.data || []);
    } catch (e) { setSubs([]); }
    setLoading(false);
  };

  useEffect(() => { loadSubs(); }, []);

  const openCreate = async () => {
    try {
      const { data } = await getVendorsAPI();
      setVendors(data.data || []);
    } catch (e) { setVendors([]); }
    setShowModal(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.vendorId || !form.planName || !form.startDate || !form.endDate || !form.price) { toast.error('Fill all required fields'); return; }
    setCreating(true);
    try {
      await createSubscriptionAPI({ ...form, price: Number(form.price) });
      toast.success('Subscription created!');
      setShowModal(false);
      setForm({ vendorId: '', planName: '', mealType: 'Lunch', startDate: '', endDate: '', price: '', preferences: '' });
      loadSubs();
    } catch (error) { toast.error(error.response?.data?.message || 'Failed'); }
    setCreating(false);
  };

  const handleStatus = async (id, status) => {
    if (status === 'Cancelled' && !window.confirm('Cancel this subscription?')) return;
    try {
      await updateSubscriptionStatusAPI(id, { status });
      toast.success(`Subscription ${status.toLowerCase()}`);
      loadSubs();
    } catch (error) { toast.error('Failed to update'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">My Subscriptions</h1><p className="text-slate-500 mt-1">Manage your meal plans</p></div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> New Plan</button>
      </div>

      {subs.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="No subscriptions yet" description="Browse vendors and subscribe to a tiffin plan" action={openCreate} actionLabel="Subscribe Now" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {subs.map((s) => (
            <div key={s._id} className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-slate-900">{s.planName}</h3>
                <span className={`badge ${s.status === 'Active' ? 'badge-active' : s.status === 'Paused' ? 'badge-paused' : s.status === 'Cancelled' ? 'badge-cancelled' : s.status === 'Expired' ? 'badge-expired' : 'badge-pending'}`}>{s.status}</span>
              </div>
              <div className="space-y-2 text-sm text-slate-600 mb-4">
                <p><span className="font-medium text-slate-700">Vendor:</span> {s.vendorId?.vendorName || 'N/A'}</p>
                <p><span className="font-medium text-slate-700">Meal:</span> {s.mealType}</p>
                <p><span className="font-medium text-slate-700">Period:</span> {new Date(s.startDate).toLocaleDateString()} – {new Date(s.endDate).toLocaleDateString()}</p>
                <p><span className="font-medium text-slate-700">Price:</span> <span className="text-lg font-bold text-primary-600">₹{s.price}</span></p>
                {s.preferences && <p><span className="font-medium text-slate-700">Preferences:</span> {s.preferences}</p>}
              </div>
              {s.status === 'Active' && (
                <div className="flex gap-2 pt-3 border-t border-slate-100">
                  <button onClick={() => handleStatus(s._id, 'Paused')} className="btn-secondary text-sm flex items-center gap-1.5 flex-1"><Pause className="w-3.5 h-3.5" /> Pause</button>
                  <button onClick={() => handleStatus(s._id, 'Cancelled')} className="btn-danger text-sm flex items-center gap-1.5 flex-1"><XCircle className="w-3.5 h-3.5" /> Cancel</button>
                </div>
              )}
              {s.status === 'Paused' && (
                <div className="pt-3 border-t border-slate-100">
                  <button onClick={() => handleStatus(s._id, 'Active')} className="btn-primary text-sm flex items-center gap-1.5 w-full justify-center"><Play className="w-3.5 h-3.5" /> Resume</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Subscription" size="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Vendor *</label><select className="input-field" value={form.vendorId} onChange={(e) => setForm({ ...form, vendorId: e.target.value })} required><option value="">Select Vendor</option>{vendors.map(v => <option key={v._id} value={v._id}>{v.vendorName}</option>)}</select></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Plan Name *</label><input className="input-field" placeholder="e.g. Monthly Lunch Plan" value={form.planName} onChange={(e) => setForm({ ...form, planName: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Meal Type *</label><select className="input-field" value={form.mealType} onChange={(e) => setForm({ ...form, mealType: e.target.value })}><option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Lunch + Dinner</option><option>All Meals</option></select></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Price (₹) *</label><input type="number" className="input-field" placeholder="2500" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Start Date *</label><input type="date" className="input-field" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">End Date *</label><input type="date" className="input-field" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required /></div>
          </div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Preferences</label><textarea className="input-field" rows={2} placeholder="e.g. No spicy food, extra chapati" value={form.preferences} onChange={(e) => setForm({ ...form, preferences: e.target.value })} /></div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={creating} className="btn-primary">{creating ? 'Creating...' : 'Subscribe'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Subscription;
