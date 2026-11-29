import { ArrowRight, BrainCircuit, MessagesSquare, Rocket } from 'lucide-react';
import { Link } from 'react-router-dom';

const values = [
  { title: 'AI-first guidance', desc: 'Actionable suggestions driven by your resume and the roles you want.', icon: BrainCircuit, to: '/dashboard/analysis' },
  { title: 'Tailored momentum', desc: 'Every feature helps you prepare, apply, and follow up with confidence.', icon: Rocket, to: '/dashboard/career-match' },
  { title: 'Human support', desc: 'A thoughtful experience designed to feel premium and approachable.', icon: MessagesSquare, to: '/dashboard/interview' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-[32px] border border-white/10 bg-[#111827] p-8 shadow-lg shadow-black/10 sm:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">About SkillBridge</p>
          <h1 className="mt-4 text-3xl font-bold text-white sm:text-4xl">We’re building the most thoughtful job-prep experience for modern professionals.</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-400">SkillBridge combines AI-powered resume intelligence, curated career content, and structured interview preparation into a single experience that feels clear, calm, and useful.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/dashboard/upload" className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 px-6 py-3 text-base font-semibold text-white shadow-md transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-indigo-400">Explore platform</Link>
            <button type="button" onClick={() => document.getElementById('skillbridge-values')?.scrollIntoView({ behavior: 'smooth' })} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-6 py-3 text-base font-semibold text-slate-200 transition hover:border-indigo-300/40 hover:bg-white/5 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400">Meet the vision <ArrowRight size={16} /></button>
          </div>
        </div>

        <div id="skillbridge-values" className="mt-10 grid gap-6 md:grid-cols-3">
          {values.map(({ title, desc, icon: Icon, to }) => (
            <Link key={title} to={to} className="group rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:shadow-[0_18px_45px_rgba(99,102,241,0.1)] focus:outline-none focus:ring-2 focus:ring-indigo-400">
              <span className="inline-flex rounded-2xl bg-indigo-400/10 p-3 text-indigo-300 transition group-hover:bg-indigo-400/20"><Icon size={18} /></span>
              <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{desc}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-300">Explore <ArrowRight size={15} /></span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
