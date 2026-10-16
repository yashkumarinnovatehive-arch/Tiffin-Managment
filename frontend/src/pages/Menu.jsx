import { useState, useEffect } from 'react';
import { getMenusAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { UtensilsCrossed, Calendar, Filter, ChefHat } from 'lucide-react';

const MenuPage = () => {
  const [loading, setLoading] = useState(true);
  const [menus, setMenus] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mealType, setMealType] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = {};
        if (date) params.date = date;
        if (mealType) params.mealType = mealType;
        const { data } = await getMenusAPI(params);
        setMenus(data.data || []);
      } catch (e) { setMenus([]); }
      setLoading(false);
    };
    load();
  }, [date, mealType]);

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Today's Menu</h1>
          <p className="text-slate-500 mt-1">Browse available meals from our vendors</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="date" className="input-field pl-10 w-44" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <select className="input-field w-36" value={mealType} onChange={(e) => setMealType(e.target.value)}>
            <option value="">All Meals</option>
            <option value="Breakfast">Breakfast</option>
            <option value="Lunch">Lunch</option>
            <option value="Dinner">Dinner</option>
          </select>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : menus.length === 0 ? (
        <EmptyState icon={UtensilsCrossed} title="No menus available" description="Try selecting a different date or meal type" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {menus.map((menu) => (
            <div key={menu._id} className="card overflow-hidden hover:shadow-lg transition-all duration-300 group">
              <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-5 py-4">
                <div className="flex items-center justify-between">
                  <span className="text-white font-semibold text-lg">{menu.mealType}</span>
                  <span className="bg-white/20 text-white text-sm font-bold px-3 py-1 rounded-full">₹{menu.price}</span>
                </div>
                <p className="text-primary-100 text-sm mt-1">{menu.vendorId?.vendorName || 'Vendor'}</p>
              </div>
              <div className="p-5">
                <div className="space-y-2 mb-4">
                  {menu.items?.map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <ChefHat className="w-3.5 h-3.5 text-primary-500 flex-shrink-0" />
                      <span className="text-sm text-slate-700">{item}</span>
                    </div>
                  ))}
                </div>
                {menu.description && <p className="text-xs text-slate-400 mb-3">{menu.description}</p>}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-500">{new Date(menu.date).toLocaleDateString()}</span>
                  <span className={`badge ${menu.isAvailable ? 'badge-active' : 'badge-cancelled'}`}>{menu.isAvailable ? 'Available' : 'Sold Out'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MenuPage;
