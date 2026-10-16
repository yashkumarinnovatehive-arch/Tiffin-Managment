import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registerAPI, getOfficesAPI } from '../services/api';
import { Eye, EyeOff, ChefHat, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'Employee', office: '', address: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [offices, setOffices] = useState([]);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    getOfficesAPI().then(res => setOffices(res.data.data || [])).catch(() => {});
  }, []);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.phone) e.phone = 'Phone is required';
    else if (!/^[6-9]\d{9}$/.test(form.phone)) e.phone = 'Enter valid 10-digit number';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Min 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const { data } = await registerAPI(form);
      if (data.success) { login(data.data); toast.success('Account created!'); navigate('/dashboard'); }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const Field = ({ id, label, type = 'text', placeholder, field, error }) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      <input id={id} type={type} className={`input-field ${error ? 'border-red-400' : ''}`} placeholder={placeholder} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-primary-600 via-primary-700 to-emerald-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"><div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl" /></div>
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center mb-8"><ChefHat className="w-9 h-9" /></div>
          <h1 className="text-4xl font-bold mb-4 leading-tight">Join TiffinBox<br />today</h1>
          <p className="text-lg text-emerald-100 leading-relaxed max-w-md">Create your account and start managing office meals with ease.</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 overflow-y-auto">
        <div className="w-full max-w-lg animate-slide-up py-8">
          <div className="flex items-center gap-2.5 mb-6 lg:hidden">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center"><ChefHat className="w-6 h-6 text-white" /></div>
            <span className="text-2xl font-bold text-primary-700">TiffinBox</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-1">Create your account</h2>
          <p className="text-slate-500 mb-6">Fill in your details to get started</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="reg-name" label="Full Name" placeholder="John Doe" field="name" error={errors.name} />
              <Field id="reg-email" label="Email" type="email" placeholder="name@company.com" field="email" error={errors.email} />
              <Field id="reg-phone" label="Mobile Number" placeholder="9876543210" field="phone" error={errors.phone} />
              <div>
                <label htmlFor="reg-role" className="block text-sm font-medium text-slate-700 mb-1.5">Role</label>
                <select id="reg-role" className="input-field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="Employee">Employee</option>
                  <option value="Vendor">Vendor / Mess Owner</option>
                </select>
              </div>
            </div>

            {form.role === 'Employee' && (
              <div>
                <label htmlFor="reg-office" className="block text-sm font-medium text-slate-700 mb-1.5">Office (Optional)</label>
                <select id="reg-office" className="input-field" value={form.office} onChange={(e) => setForm({ ...form, office: e.target.value })}>
                  <option value="">Select Office</option>
                  {offices.map(o => <option key={o._id} value={o._id}>{o.officeName} - {o.companyName}</option>)}
                </select>
              </div>
            )}

            <Field id="reg-address" label="Address" placeholder="Your address" field="address" error={errors.address} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <input id="reg-password" type={showPassword ? 'text' : 'password'} className={`input-field pr-11 ${errors.password ? 'border-red-400' : ''}`} placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
              </div>
              <Field id="reg-confirm" label="Confirm Password" type="password" placeholder="••••••••" field="confirmPassword" error={errors.confirmPassword} />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Create Account <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account? <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
