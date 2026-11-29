import { BellRing, CheckCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { PageLoader } from '../components/ui/Loader';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../services/mockApi';

const timeAgo = (dateString) => {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    getNotifications()
      .then((res) => setNotifications(res.data?.notifications || []))
      .catch(() => setError('Unable to load notifications right now.'));
  };

  useEffect(() => {
    load();
  }, []);

  const handleMarkRead = async (id) => {
    setNotifications((prev) => prev.map((item) => (item._id === id ? { ...item, read: true } : item)));
    try {
      await markNotificationRead(id);
    } catch {
      load();
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    try {
      await markAllNotificationsRead();
    } catch {
      load();
    }
  };

  if (notifications === null && !error) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Notifications</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Stay on top of the moments that matter</h1>
        </div>
        {!!notifications?.length && (
          <Button variant="outline" icon={CheckCheck} onClick={handleMarkAllRead}>Mark all as read</Button>
        )}
      </div>

      <Card className="p-6">
        {error && <p className="text-sm text-rose-600">{error}</p>}

        {!error && !notifications.length && (
          <div className="py-10 text-center">
            <p className="text-lg font-semibold text-slate-900">No notifications yet</p>
            <p className="mt-2 text-sm text-slate-600">Upload a resume or generate an interview prep set to see activity here.</p>
          </div>
        )}

        {!error && !!notifications.length && (
          <div className="space-y-3">
            {notifications.map((item) => (
              <button
                type="button"
                key={item._id}
                onClick={() => !item.read && handleMarkRead(item._id)}
                className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${item.read ? 'border-slate-200 bg-white' : 'border-primary-200 bg-primary-50 hover:bg-primary-100'}`}
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.read ? 'bg-slate-100 text-slate-600' : 'bg-primary-100 text-primary-600'}`}>
                  <BellRing size={16} />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{item.message}</p>
                  <p className="mt-1 text-sm text-slate-500">{timeAgo(item.createdAt)}</p>
                </div>
                {!item.read && <span className="rounded-full bg-primary-600 px-2.5 py-1 text-xs font-semibold text-white">New</span>}
              </button>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
