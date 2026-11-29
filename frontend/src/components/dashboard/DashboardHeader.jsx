import { Bell, ChevronDown, LogOut, Menu, Search, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getNotifications } from '../../services/mockApi';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/dashboard/upload': 'Resume Analyzer',
  '/dashboard/analysis': 'Resume Analysis',
  '/dashboard/career-match': 'Career Match',
  '/dashboard/interview': 'Interview Studio',
  '/dashboard/roadmap': 'Career Roadmap',
  '/dashboard/history': 'Resume History',
  '/dashboard/profile': 'Profile',
  '/dashboard/settings': 'Settings',
  '/dashboard/notifications': 'Notifications',
};

const timeAgo = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

export default function DashboardHeader({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationError, setNotificationError] = useState('');
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const profileRef = useRef(null);
  const notificationRef = useRef(null);
  const title = pageTitles[location.pathname] || 'Your workspace';

  useEffect(() => {
    let ignore = false;
    getNotifications()
      .then((response) => {
        if (!ignore) setNotifications(response.data?.notifications || []);
      })
      .catch(() => {});
    return () => { ignore = true; };
  }, []);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!profileRef.current?.contains(event.target)) setProfileOpen(false);
      if (!notificationRef.current?.contains(event.target)) setNotificationsOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const search = query.trim();
    navigate(search ? `/dashboard?search=${encodeURIComponent(search)}` : '/dashboard');
  };

  const toggleNotifications = async () => {
    const next = !notificationsOpen;
    setNotificationsOpen(next);
    setProfileOpen(false);
    if (!next) return;
    setLoadingNotifications(true);
    setNotificationError('');
    try {
      const response = await getNotifications();
      setNotifications(response.data?.notifications || []);
    } catch {
      setNotificationError('Notifications are unavailable right now.');
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const avatar = user?.avatar || user?.profilePicture || user?.photoURL;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="flex min-h-[72px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={onMenuClick} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden" aria-label="Open dashboard navigation">
          <Menu size={20} />
        </button>
        <h1 className="hidden min-w-[145px] text-lg font-bold tracking-tight text-slate-900 sm:block">{title}</h1>

        <form onSubmit={handleSearch} role="search" className="ml-auto flex h-10 w-full max-w-[410px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 transition focus-within:border-blue-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-50">
          <Search size={17} className="shrink-0 text-slate-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search resumes, roles..." aria-label="Search dashboard" className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400" />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="rounded p-0.5 text-slate-400 hover:text-slate-700"><X size={15} /></button>}
        </form>

        <div className="relative" ref={notificationRef}>
          <button type="button" onClick={toggleNotifications} className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900" aria-label="Open notifications" aria-expanded={notificationsOpen}>
            <Bell size={19} />
            {notifications.some((item) => !item.read) && <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />}
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                <div>
                  <p className="text-sm font-bold text-slate-900">Notifications</p>
                  <p className="text-xs text-slate-500">{notifications.filter((item) => !item.read).length} unread</p>
                </div>
                <button type="button" onClick={() => { setNotificationsOpen(false); navigate('/dashboard/notifications'); }} className="text-xs font-semibold text-blue-700 hover:text-blue-900">View all</button>
              </div>
              <div className="max-h-[320px] overflow-y-auto p-2">
                {loadingNotifications && <p className="px-3 py-5 text-center text-sm text-slate-500">Loading notifications…</p>}
                {!loadingNotifications && notificationError && <p className="px-3 py-5 text-center text-sm text-rose-600">{notificationError}</p>}
                {!loadingNotifications && !notificationError && !notifications.length && <p className="px-3 py-6 text-center text-sm text-slate-500">You’re all caught up.</p>}
                {!loadingNotifications && !notificationError && notifications.slice(0, 5).map((notification) => (
                  <button type="button" key={notification._id} onClick={() => { setNotificationsOpen(false); navigate('/dashboard/notifications'); }} className="flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-slate-50">
                    <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${notification.read ? 'bg-slate-200' : 'bg-blue-600'}`} />
                    <span className="min-w-0">
                      <span className="block text-sm leading-5 text-slate-700">{notification.message}</span>
                      <span className="mt-1 block text-[11px] text-slate-400">{timeAgo(notification.createdAt)}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={profileRef}>
          <button type="button" onClick={() => { setProfileOpen((value) => !value); setNotificationsOpen(false); }} className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100" aria-label="Open profile menu" aria-expanded={profileOpen}>
            {avatar
              ? <img src={avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
              : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-400/15 text-xs font-bold text-indigo-200">{user?.name?.trim()?.[0]?.toUpperCase() || 'U'}</span>}
            <span className="hidden max-w-[110px] truncate text-sm font-semibold text-slate-700 lg:block">{user?.name || 'Account'}</span>
            <ChevronDown size={15} className={`hidden text-slate-400 transition sm:block ${profileOpen ? 'rotate-180' : ''}`} />
          </button>
          {profileOpen && (
            <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
              <div className="border-b border-slate-100 px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-slate-900">{user?.name || 'Account'}</p>
                <p className="truncate text-xs text-slate-500">{user?.email || ''}</p>
              </div>
              <button type="button" onClick={() => { setProfileOpen(false); navigate('/dashboard/profile'); }} className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"><UserRound size={16} /> View profile</button>
              <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"><LogOut size={16} /> Log out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
