import { useState, useEffect } from 'react';
import { getNotificationsAPI, markAsReadAPI, markAllAsReadAPI, deleteNotificationAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { Bell, Check, CheckCheck, Trash2, Info, CheckCircle, AlertTriangle, XCircle, ShoppingBag, CalendarCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const Notifications = () => {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = async () => {
    try {
      const { data } = await getNotificationsAPI({ limit: 50 });
      setNotifications(data.data || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (e) { setNotifications([]); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleRead = async (id) => {
    try { await markAsReadAPI(id); load(); } catch (e) {}
  };

  const handleReadAll = async () => {
    try { await markAllAsReadAPI(); toast.success('All marked as read'); load(); } catch (e) { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    try { await deleteNotificationAPI(id); toast.success('Deleted'); load(); } catch (e) { toast.error('Failed'); }
  };

  const typeIcons = { info: Info, success: CheckCircle, warning: AlertTriangle, error: XCircle, order: ShoppingBag, subscription: CalendarCheck, system: Bell };
  const typeColors = { info: 'text-blue-500', success: 'text-emerald-500', warning: 'text-amber-500', error: 'text-red-500', order: 'text-purple-500', subscription: 'text-primary-500', system: 'text-slate-500' };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">Notifications</h1><p className="text-slate-500 mt-1">{unreadCount} unread</p></div>
        {unreadCount > 0 && <button onClick={handleReadAll} className="btn-secondary text-sm flex items-center gap-1.5"><CheckCheck className="w-4 h-4" /> Mark all read</button>}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" description="You're all caught up!" />
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const Icon = typeIcons[n.type] || Bell;
            return (
              <div key={n._id} className={`card p-4 flex items-start gap-3 transition-all ${!n.isRead ? 'bg-primary-50/50 border-primary-100' : ''}`}>
                <div className={`mt-0.5 ${typeColors[n.type] || 'text-slate-500'}`}><Icon className="w-5 h-5" /></div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${!n.isRead ? 'text-slate-900' : 'text-slate-700'}`}>{n.title}</p>
                  <p className="text-sm text-slate-500 mt-0.5">{n.message}</p>
                  <p className="text-xs text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-1">
                  {!n.isRead && <button onClick={() => handleRead(n._id)} className="p-1.5 hover:bg-primary-100 rounded-lg transition-colors" title="Mark as read"><Check className="w-4 h-4 text-primary-600" /></button>}
                  <button onClick={() => handleDelete(n._id)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors" title="Delete"><Trash2 className="w-4 h-4 text-red-400" /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Notifications;
