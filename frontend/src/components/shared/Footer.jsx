import { Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const footerSections = [
  {
    title: 'PLATFORM',
    links: [
      { label: 'Resume Analysis', to: '/dashboard/analysis' },
      { label: 'Career Match', to: '/dashboard/career-match' },
      { label: 'Interview Studio', to: '/dashboard/interview' },
      { label: 'Career Roadmap', to: '/dashboard/roadmap' },
      { label: 'Skill Recommendations', to: '/dashboard' },
    ],
  },
  {
    title: 'COMPANY',
    links: [
      { label: 'Home', to: '/' },
      { label: 'About', to: '/about' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
    ],
  },
  {
    title: 'ACCOUNT',
    links: [
      { label: 'Sign In', to: '/signin', auth: 'loggedOut' },
      { label: 'Sign Up', to: '/register', auth: 'loggedOut' },
      { label: 'Dashboard', to: '/dashboard', auth: 'loggedIn' },
      { label: 'Profile', to: '/dashboard/profile', auth: 'loggedIn' },
      { label: 'Sign Out', action: 'logout', auth: 'loggedIn' },
    ],
  },
];

function FooterBrand() {
  return (
    <div className="mb-10">
      <Link to="/" className="inline-flex items-center gap-3" aria-label="SkillBridge home">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 text-white shadow-lg shadow-primary-950/30">
          <Zap size={19} fill="currentColor" />
        </span>
        <span className="text-lg font-bold tracking-tight text-white">Skill<span className="text-primary-300">Bridge</span></span>
      </Link>
    </div>
  );
}

function FooterSection({ title, links, onAction }) {
  return (
    <nav aria-label={`${title} links`}>
      <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white">{title}</h2>
      <ul className="footer-links mt-5">
        {links.filter((link) => link.enabled !== false).map((link) => (
          <li key={link.to || link.action || link.label}>
            {link.action ? (
              <button type="button" onClick={() => onAction?.(link.action)} className="text-left text-sm leading-6 text-slate-400 transition hover:text-white focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 focus:ring-offset-slate-950">
                {link.label}
              </button>
            ) : (
              <Link to={link.to} className="text-sm leading-6 text-slate-400 transition hover:text-white focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 focus:ring-offset-slate-950">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

function FooterBottomBar() {
  return (
    <div className="footer-bottom border-t border-slate-800/90 pt-6">
      <p className="text-sm text-slate-500">© 2026 SkillBridge</p>
    </div>
  );
}

export default function Footer() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const handleAction = async () => {
    await logout();
    navigate('/');
  };
  const sections = footerSections.map((section) => ({
    ...section,
    links: section.links.filter((link) => {
      if (link.auth === 'loggedIn') return isAuthenticated;
      if (link.auth === 'loggedOut') return !isAuthenticated;
      return true;
    }),
  }));

  return (
    <footer className="relative overflow-hidden bg-slate-950 text-slate-300">
      <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-primary-600/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-secondary-600/10 blur-3xl" />
      <div className="footer-container relative mx-auto max-w-7xl">
        <FooterBrand />
        <div className="footer-grid grid grid-cols-1 md:grid-cols-3">
          {sections.map((section) => <FooterSection key={section.title} {...section} onAction={handleAction} />)}
        </div>
        <FooterBottomBar />
      </div>
    </footer>
  );
}
