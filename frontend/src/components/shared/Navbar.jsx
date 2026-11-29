import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/helpers';
import Button from '../ui/Button';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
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

  return (
    <header className={cn(
      'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
      scrolled
        ? isDarkPage
          ? 'bg-[#0B0F19]/90 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/10'
          : 'bg-white/90 backdrop-blur-xl border-b border-slate-200/60 shadow-sm'
        : isDarkPage
          ? 'bg-[#0B0F19]/95 backdrop-blur-xl border-b border-white/10'
          : 'bg-transparent'
    )}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-600 to-secondary-600 flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
              <Zap size={16} className="text-white" />
            </div>
            <span className={cn('font-bold text-lg', isDarkPage ? 'text-white' : 'text-slate-900')}>
              Skill<span className="gradient-text">Bridge</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => cn(
                  'px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  isDarkPage
                    ? isActive
                      ? 'text-indigo-300 bg-indigo-400/10'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                    : isActive
                      ? 'text-primary-600 bg-primary-50'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                )}
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/dashboard" className={cn('rounded-lg px-3.5 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-primary-400', isDarkPage ? 'text-slate-300 hover:bg-white/5 hover:text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900')}>Dashboard</Link>
                <Button variant="ghost" size="sm" onClick={handleLogout}>Sign Out</Button>
              </div>
            ) : (
              <>
                <Link to="/signin" className={cn('rounded-lg px-3.5 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-primary-400', isDarkPage ? 'text-slate-300 hover:bg-white/5 hover:text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900')}>Sign In</Link>
                <Link to="/register" className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-primary-600 to-secondary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2">Sign Up Free</Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            className={cn('md:hidden p-2 rounded-lg transition-colors', isDarkPage ? 'text-slate-300 hover:bg-white/5' : 'text-slate-600 hover:bg-slate-100')}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={cn('md:hidden border-b overflow-hidden', isDarkPage ? 'bg-[#111827] border-white/10' : 'bg-white border-slate-200')}
          >
            <div className="px-4 py-3 space-y-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => cn(
                    'block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    isDarkPage
                      ? isActive
                        ? 'text-indigo-300 bg-indigo-400/10'
                        : 'text-slate-300 hover:bg-white/5'
                      : isActive
                        ? 'text-primary-600 bg-primary-50'
                        : 'text-slate-600 hover:bg-slate-50'
                  )}
                >
                  {link.label}
                </NavLink>
              ))}
              <div className={cn('pt-3 flex flex-col gap-2 border-t', isDarkPage ? 'border-white/10' : 'border-slate-100')}>
                {user ? (
                  <>
                    <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-primary-600 to-secondary-600 px-4 py-2.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2">Dashboard</Link>
                    <Button variant="outline" fullWidth onClick={() => { handleLogout(); setMobileOpen(false); }}>Sign Out</Button>
                  </>
                ) : (
                  <>
                    <Link to="/signin" onClick={() => setMobileOpen(false)} className={cn('inline-flex w-full items-center justify-center rounded-lg border px-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-400', isDarkPage ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700')}>Sign In</Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-primary-600 to-secondary-600 px-4 py-2.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2">Sign Up Free</Link>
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
