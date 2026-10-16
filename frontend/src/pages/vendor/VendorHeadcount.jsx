import { useState, useEffect } from 'react';
import { getVendorHeadcountAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { ClipboardList } from 'lucide-react';

const VendorHeadcount = () => {
  const [loading, setLoading] = useState(true);
  const [headcounts, setHeadcounts] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try { const { data } = await getVendorHeadcountAPI({ date }); setHeadcounts(data.data || []); } catch (e) { setHeadcounts([]); }
      setLoading(false);
    };
    load();
  }, [date]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">Headcount</h1><p className="text-slate-500 mt-1">Daily meal requirement from offices</p></div>
        <input type="date" className="input-field w-44" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      {headcounts.length === 0 ? <EmptyState icon={ClipboardList} title="No headcount data" description="Office headcounts will appear here" /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {headcounts.map(h => (
            <div key={h._id} className="card p-5">
              <h3 className="font-semibold text-slate-900 mb-1">{h.officeId?.officeName || 'Office'}</h3>
              <p className="text-sm text-slate-500 mb-3">{h.officeId?.companyName} • {h.mealType}</p>
              <div className="grid grid-cols-4 gap-2">
                <div className="bg-slate-50 rounded-lg p-3 text-center"><p className="text-xl font-bold text-slate-900">{h.totalEmployees}</p><p className="text-xs text-slate-500">Total</p></div>
                <div className="bg-primary-50 rounded-lg p-3 text-center"><p className="text-xl font-bold text-primary-600">{h.confirmedMeals}</p><p className="text-xs text-slate-500">Confirmed</p></div>
                <div className="bg-red-50 rounded-lg p-3 text-center"><p className="text-xl font-bold text-red-600">{h.cancelledMeals}</p><p className="text-xs text-slate-500">Cancelled</p></div>
                <div className="bg-blue-50 rounded-lg p-3 text-center"><p className="text-xl font-bold text-blue-600">{h.finalCount}</p><p className="text-xs text-slate-500">Final</p></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VendorHeadcount;
