import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProfileAPI, updateProfileAPI, getOfficesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { UserCircle, Mail, Phone, MapPin, Building2, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', address: '' , office: ''});
  const [offices, setOffices] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRes, officesRes] = await Promise.all([
          getProfileAPI(),
          getOfficesAPI().catch(() => ({ data: { data: [] } })),
        ]);
        const p = profileRes.data.data;
        setForm({ name: p.name || '', phone: p.phone || '', address: p.address || '', office: p.office?._id || p.office || '' });
        setOffices(officesRes.data.data || []);
      } catch (e) { toast.error('Failed to load profile'); }
      setLoading(false);
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await updateProfileAPI(form);
      if (data.success) { updateUser({ name: form.name, phone: form.phone }); toast.success('Profile updated!'); }
    } catch (error) { toast.error('Failed to update profile'); }
    setSaving(false);
  };

  if (loading) return <LoadingSpinner text="Loading profile..." />;

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Profile Settings</h1>
      <div className="card p-6">
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-200">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-primary-200">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{user?.name}</h2>
            <p className="text-slate-500">{user?.email}</p>
            <span className="badge badge-active mt-1">{user?.role}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-1.5"><UserCircle className="w-4 h-4" /> Full Name</label>
            <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-1.5"><Mail className="w-4 h-4" /> Email</label>
            <input className="input-field bg-slate-50" value={user?.email} disabled />
            <p className="text-xs text-slate-400 mt-1">Email cannot be changed</p>
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-1.5"><Phone className="w-4 h-4" /> Phone</label>
            <input className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-1.5"><MapPin className="w-4 h-4" /> Address</label>
            <textarea className="input-field" rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          {user?.role === 'Employee' && (
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-1.5"><Building2 className="w-4 h-4" /> Office</label>
              <select className="input-field" value={form.office} onChange={(e) => setForm({ ...form, office: e.target.value })}>
                <option value="">Select Office</option>
                {offices.map(o => <option key={o._id} value={o._id}>{o.officeName} - {o.companyName}</option>)}
              </select>
            </div>
          )}
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
