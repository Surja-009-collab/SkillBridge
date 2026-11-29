import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/helpers';
import Button from '../ui/Button';

const navLinks = [
  { to: '/', label: 'Home', type: 'route' },

  { to: '/about', label: 'About', type: 'route' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isDarkPage = ['/', '/about', '/privacy', '/terms'].includes(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const navLinkClass = (isActive = false) => cn(
    'rounded-xl px-3 py-2 text-sm font-medium transition duration-200',
    isDarkPage
      ? isActive
        ? 'bg-white/[0.07] text-white'
        : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
      : isActive
        ? 'text-primary-600 bg-primary-50'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  );

  return (
    <header className={cn(
      'fixed inset-x-0 top-0 z-40 border-b transition-all duration-300',
      scrolled
        ? isDarkPage
          ? 'border-white/[0.08] bg-[#09090B]/90 shadow-[0_12px_35px_rgba(0,0,0,0.2)] backdrop-blur-xl'
          : 'bg-white/90 backdrop-blur-xl border-b border-slate-200/60 shadow-sm'
        : isDarkPage
          ? 'border-white/[0.06] bg-[#09090B]/70 backdrop-blur-xl'
          : 'bg-transparent'
    )}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" aria-label="SkillBridge home" className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 to-indigo-600 shadow-[0_5px_20px_rgba(124,58,237,0.25)] transition duration-300 group-hover:shadow-[0_7px_26px_rgba(124,58,237,0.42)]">
              <Zap size={17} className="text-white" />
            </div>
            <span className={cn('text-[1.05rem] font-semibold tracking-[-0.035em]', isDarkPage ? 'text-white' : 'text-slate-900')}>
              Skill<span className={isDarkPage ? 'bg-gradient-to-r from-violet-300 to-cyan-200 bg-clip-text text-transparent' : 'gradient-text'}>Bridge</span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              link.type === 'anchor'
                ? (
                  <a key={link.to} href={link.to} className={navLinkClass()}>
                    {link.label}
                  </a>
                )
                : (
                  <NavLink key={link.to} to={link.to} end={link.to === '/'} className={({ isActive }) => navLinkClass(isActive)}>
                    {link.label}
                  </NavLink>
                )
            ))}
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            {user ? (
              <div className="flex items-center gap-2">
                <Link to="/dashboard" className={cn('rounded-xl px-3.5 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300', isDarkPage ? 'text-slate-300 hover:bg-white/5 hover:text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900')}>Dashboard</Link>
                <Button variant="ghost" size="sm" onClick={handleLogout} className={isDarkPage ? 'text-slate-300 hover:bg-white/5 hover:text-white' : ''}>Sign out</Button>
              </div>
            ) : (
              <>
                <Link to="/signin" className={cn('rounded-xl px-3.5 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300', isDarkPage ? 'text-slate-300 hover:bg-white/5 hover:text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900')}>Sign in</Link>
                <Link to="/register" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_22px_rgba(124,58,237,0.24)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(124,58,237,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b]">
                  Get started <ArrowRight size={14} />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className={cn('rounded-xl p-2.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 md:hidden', isDarkPage ? 'text-slate-300 hover:bg-white/5' : 'text-slate-600 hover:bg-slate-100')}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            id="mobile-navigation"
            className={cn('overflow-hidden border-t md:hidden', isDarkPage ? 'border-white/[0.07] bg-[#0d0d12]/95 backdrop-blur-2xl' : 'border-slate-200 bg-white')}
          >
            <div className="space-y-1 px-4 py-3">
              {navLinks.map((link) => (
                link.type === 'anchor'
                  ? (
                    <a key={link.to} href={link.to} onClick={() => setMobileOpen(false)} className={cn('block', navLinkClass())}>
                      {link.label}
                    </a>
                  )
                  : (
                    <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={() => setMobileOpen(false)} className={({ isActive }) => cn('block', navLinkClass(isActive))}>
                      {link.label}
                    </NavLink>
                  )
              ))}
              <div className={cn('mt-3 flex flex-col gap-2 border-t pt-3', isDarkPage ? 'border-white/[0.08]' : 'border-slate-100')}>
                {user ? (
                  <>
                    <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300">Dashboard</Link>
                    <Button variant="outline" fullWidth onClick={() => { handleLogout(); setMobileOpen(false); }}>Sign Out</Button>
                  </>
                ) : (
                  <>
                    <Link to="/signin" onClick={() => setMobileOpen(false)} className={cn('inline-flex w-full items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300', isDarkPage ? 'border-white/10 text-slate-200 hover:bg-white/[0.04]' : 'border-slate-200 text-slate-700')}>Sign in</Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300">Get started <ArrowRight size={15} /></Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
