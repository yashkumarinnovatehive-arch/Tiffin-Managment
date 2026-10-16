import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getVendorsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { Store, Star, MapPin, Search, Phone } from 'lucide-react';

const Vendors = () => {
  const [loading, setLoading] = useState(true);
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await getVendorsAPI({ search });
        setVendors(data.data || []);
      } catch (e) { setVendors([]); }
      setLoading(false);
    };
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Available Vendors</h1>
          <p className="text-slate-500 mt-1">Browse approved tiffin vendors in your area</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input className="input-field pl-10" placeholder="Search vendors..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? <LoadingSpinner /> : vendors.length === 0 ? (
        <EmptyState icon={Store} title="No vendors found" description="Try adjusting your search or check back later" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {vendors.map((v) => (
            <div key={v._id} className="card p-5 hover:shadow-lg transition-all duration-300">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Store className="w-7 h-7 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 truncate">{v.vendorName}</h3>
                  <p className="text-sm text-slate-500">{v.ownerName}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span className="text-sm font-medium text-slate-600">{v.rating || 'New'}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-slate-500"><MapPin className="w-3.5 h-3.5" />{v.address}</div>
                <div className="flex items-center gap-2 text-sm text-slate-500"><Phone className="w-3.5 h-3.5" />{v.phone}</div>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {v.cuisineType?.map((c, i) => (
                  <span key={i} className="bg-primary-50 text-primary-700 text-xs font-medium px-2 py-0.5 rounded">{c}</span>
                ))}
              </div>
              {v.description && <p className="text-xs text-slate-400 mb-4 line-clamp-2">{v.description}</p>}
              <Link to={`/menu?vendorId=${v._id}`} className="btn-primary w-full text-center text-sm block">View Menu</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Vendors;
