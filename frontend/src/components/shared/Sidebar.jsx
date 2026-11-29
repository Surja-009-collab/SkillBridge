import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark, BriefcaseBusiness, ChevronLeft, ChevronRight, FileClock,
  FileUp, LayoutDashboard, LogOut, Map, Mic2, Settings, ShieldCheck, UserRound, Users, X, Zap,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/helpers';

const userNavigation = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/dashboard/upload', icon: FileUp, label: 'Resume Analyzer' },
  { to: '/dashboard/career-match', icon: BriefcaseBusiness, label: 'Career Match' },
  { to: '/dashboard/interview', icon: Mic2, label: 'Interview Studio' },
  { to: '/dashboard/roadmap', icon: Map, label: 'Career Roadmap' },
  { to: '/dashboard/history', icon: FileClock, label: 'Resume History' },
  { to: '/dashboard/interview/dashboard', icon: Bookmark, label: 'Saved Questions' },
];

const adminNavigation = [
  { to: '/dashboard/admin', icon: ShieldCheck, label: 'Overview', end: true },
  { to: '/dashboard/admin/users', icon: Users, label: 'Users' },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navigation = user?.role === 'admin' ? adminNavigation : userNavigation;
  const showLabels = mobileOpen || !collapsed;

  const handleLogout = async () => {
    await logout();
    navigate('/');
    onClose?.();
  };

  const linkClass = ({ isActive }) => cn(
    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors',
    isActive
      ? 'bg-indigo-400/15 text-indigo-100 shadow-sm'
      : 'text-slate-300 hover:bg-white/10 hover:text-white',
  );

  return (
    <>
      {mobileOpen && <button type="button" className="fixed inset-0 z-40 bg-slate-950/50 md:hidden" onClick={onClose} aria-label="Close navigation" />}
      <motion.aside
        animate={{ width: mobileOpen ? 276 : collapsed ? 76 : 260 }}
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex h-screen shrink-0 flex-col overflow-hidden bg-[#111827] text-white transition-transform duration-200 md:sticky md:top-0 md:z-10 md:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-secondary-600 shadow-sm"><Zap size={18} fill="currentColor" /></span>
            {showLabels && <span className="truncate text-[17px] font-bold tracking-tight">SkillBridge</span>}
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-300 hover:bg-white/10 md:hidden" aria-label="Close sidebar"><X size={18} /></button>
          <button type="button" onClick={() => setCollapsed((value) => !value)} className="absolute right-2 top-[25px] hidden rounded-md p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white md:block" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        {showLabels && <div className="px-5 pb-2 pt-6 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Workspace</div>}
        <nav className={cn('flex-1 space-y-1 overflow-y-auto pb-4 pt-6', showLabels ? 'px-3' : 'px-2')} aria-label="Dashboard navigation">
          {navigation.map(({ to, icon: Icon, label, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose} title={showLabels ? undefined : label} className={({ isActive }) => cn(linkClass({ isActive }), !showLabels && 'justify-center px-0')}>
              <Icon size={18} className="shrink-0 opacity-90" />
              {showLabels && <span className="truncate">{label}</span>}
              {label === 'Overview' && showLabels && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-300" />}
            </NavLink>
          ))}
          {user?.role !== 'admin' && (
            <div className="mt-5 border-t border-white/10 pt-5">
              {showLabels && <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Account</p>}
              <NavLink to="/dashboard/profile" onClick={onClose} title={showLabels ? undefined : 'Profile'} className={({ isActive }) => cn(linkClass({ isActive }), !showLabels && 'justify-center px-0')}><UserRound size={18} />{showLabels && 'Profile'}</NavLink>
              <NavLink to="/dashboard/settings" onClick={onClose} title={showLabels ? undefined : 'Settings'} className={({ isActive }) => cn(linkClass({ isActive }), !showLabels && 'justify-center px-0')}><Settings size={18} />{showLabels && 'Settings'}</NavLink>
            </div>
          )}
        </nav>

        <div className="shrink-0 border-t border-white/10 p-3">
          <div className={cn('flex items-center gap-3 rounded-xl px-2 py-2', !showLabels && 'justify-center')}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-bold text-white">
              {user?.name?.trim()?.[0]?.toUpperCase() || 'U'}
            </span>
            {showLabels && <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-white">{user?.name || 'Your account'}</span>
              <span className="block truncate text-[11px] text-slate-400">{user?.email || 'Member'}</span>
            </span>}
            <button type="button" onClick={handleLogout} className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300" aria-label="Log out" title="Log out">
              {showLabels && <LogOut size={16} />}
              {!showLabels && <LogOut size={15} />}
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
