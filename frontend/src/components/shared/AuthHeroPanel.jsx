export default function AuthHeroPanel({ children }) {
  return (
    <aside className="auth-column auth-hero-panel" aria-label="SkillBridge career growth">
      <div className="auth-ambient auth-ambient-top" />
      <div className="auth-ambient auth-ambient-bottom" />
      <div className="auth-hero-content">
        <div>
          <h2 className="auth-hero-title">Better Skills,<br />Brighter Future.</h2>
          <p className="auth-hero-copy">Build real projects, practice your skills, and prepare for your dream career with SkillBridge.</p>
        </div>
        {children}
      </div>
    </aside>
  );
}
