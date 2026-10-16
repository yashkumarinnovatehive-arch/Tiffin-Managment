import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getDailyHeadcountAPI, submitHeadcountAPI, getOfficesAPI, getVendorsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import { ClipboardList, Plus, Users, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Headcount = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [headcounts, setHeadcounts] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ officeId: '', vendorId: '', date: new Date().toISOString().split('T')[0], mealType: 'Lunch', totalEmployees: '', confirmedMeals: '', cancelledMeals: '' });
  const [offices, setOffices] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (date) params.date = date;
      const { data } = await getDailyHeadcountAPI(params);
      setHeadcounts(data.data || []);
    } catch (e) { setHeadcounts([]); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [date]);

  const openSubmit = async () => {
    try {
      const [officesRes, vendorsRes] = await Promise.all([getOfficesAPI(), getVendorsAPI()]);
      setOffices(officesRes.data.data || []);
      setVendors(vendorsRes.data.data || []);
    } catch (e) {}
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.officeId || !form.vendorId) { toast.error('Select office and vendor'); return; }
    setSubmitting(true);
    try {
      await submitHeadcountAPI({ ...form, totalEmployees: Number(form.totalEmployees) || 0, confirmedMeals: Number(form.confirmedMeals) || 0, cancelledMeals: Number(form.cancelledMeals) || 0 });
      toast.success('Headcount submitted!');
      setShowModal(false);
      load();
    } catch (error) { toast.error(error.response?.data?.message || 'Failed'); }
    setSubmitting(false);
  };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">Daily Headcount</h1><p className="text-slate-500 mt-1">Track daily meal requirements</p></div>
        <div className="flex gap-3">
          <input type="date" className="input-field w-44" value={date} onChange={(e) => setDate(e.target.value)} />
          <button onClick={openSubmit} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> Submit</button>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : headcounts.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No headcount data" description="Submit daily headcount to track meal requirements" action={openSubmit} actionLabel="Submit Headcount" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {headcounts.map((h) => (
            <div key={h._id} className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-slate-900">{h.officeId?.officeName || 'Office'}</h3>
                <span className="badge badge-active">{h.mealType}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-slate-50 rounded-lg p-3 text-center"><p className="text-2xl font-bold text-slate-900">{h.totalEmployees}</p><p className="text-xs text-slate-500">Total</p></div>
                <div className="bg-primary-50 rounded-lg p-3 text-center"><p className="text-2xl font-bold text-primary-600">{h.confirmedMeals}</p><p className="text-xs text-slate-500">Confirmed</p></div>
                <div className="bg-red-50 rounded-lg p-3 text-center"><p className="text-2xl font-bold text-red-600">{h.cancelledMeals}</p><p className="text-xs text-slate-500">Cancelled</p></div>
                <div className="bg-blue-50 rounded-lg p-3 text-center"><p className="text-2xl font-bold text-blue-600">{h.finalCount}</p><p className="text-xs text-slate-500">Final Count</p></div>
              </div>
              <div className="text-xs text-slate-400 flex justify-between border-t border-slate-100 pt-3">
                <span>{h.vendorId?.vendorName || 'Vendor'}</span>
                <span>{new Date(h.date).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Submit Daily Headcount">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Office *</label><select className="input-field" value={form.officeId} onChange={(e) => setForm({ ...form, officeId: e.target.value })} required><option value="">Select</option>{offices.map(o => <option key={o._id} value={o._id}>{o.officeName}</option>)}</select></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Vendor *</label><select className="input-field" value={form.vendorId} onChange={(e) => setForm({ ...form, vendorId: e.target.value })} required><option value="">Select</option>{vendors.map(v => <option key={v._id} value={v._id}>{v.vendorName}</option>)}</select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Date</label><input type="date" className="input-field" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Meal Type</label><select className="input-field" value={form.mealType} onChange={(e) => setForm({ ...form, mealType: e.target.value })}><option>Breakfast</option><option>Lunch</option><option>Dinner</option></select></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Total</label><input type="number" className="input-field" value={form.totalEmployees} onChange={(e) => setForm({ ...form, totalEmployees: e.target.value })} /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Confirmed</label><input type="number" className="input-field" value={form.confirmedMeals} onChange={(e) => setForm({ ...form, confirmedMeals: e.target.value })} /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Cancelled</label><input type="number" className="input-field" value={form.cancelledMeals} onChange={(e) => setForm({ ...form, cancelledMeals: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Submitting...' : 'Submit'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Headcount;
