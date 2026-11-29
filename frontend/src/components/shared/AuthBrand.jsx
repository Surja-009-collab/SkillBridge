import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AuthBrand() {
  return (
    <Link to="/" className="auth-brand" aria-label="SkillBridge home">
      <span className="auth-brand-mark">
        <Zap size={21} fill="currentColor" />
      </span>
      <span>
        <span className="auth-brand-name">Skill<span className="auth-gradient-text">Bridge</span></span>
        <span className="auth-brand-subtitle">Career growth</span>
      </span>
    </Link>
  );
}
