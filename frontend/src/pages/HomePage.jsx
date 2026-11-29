import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, BookOpen, Briefcase, Mic2, Play, ShieldCheck, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';

const highlights = [
  { title: 'ATS Score', value: '82/100', icon: ShieldCheck, to: '/dashboard/analysis' },
  { title: 'Career Match', value: '89%', icon: Briefcase, to: '/dashboard/career-match' },
  { title: 'Interview Prep', value: '24/30', icon: Mic2, to: '/dashboard/interview' },
  { title: 'Learning', value: '7 courses', icon: BookOpen, to: '/dashboard/roadmap' },
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100">
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_8%,rgba(99,102,241,0.2),transparent_38%),radial-gradient(ellipse_at_88%_18%,rgba(124,58,237,0.18),transparent_36%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] items-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-3 py-1.5 text-sm font-medium text-indigo-200 shadow-sm backdrop-blur">
                <Sparkles size={16} />
                AI-powered resume intelligence for modern careers
              </div>
              <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white">
                Land your next role with clarity and confidence.
              </h1>
              <p className="mt-6 max-w-2xl text-lg text-slate-400 leading-8">
                SkillBridge analyzes your resume, matches you to the best opportunities, and prepares you for interviews with a premium, AI-driven workflow.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Button size="lg" onClick={() => navigate('/register')}>Start Free</Button>
                <button type="button" onClick={() => document.getElementById('resume-snapshot')?.scrollIntoView({ behavior: 'smooth' })} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-6 py-3 text-base font-semibold text-slate-200 transition hover:border-indigo-300/40 hover:bg-white/5 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400">
                  <Play size={16} /> Watch Demo
                </button>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {highlights.map(({ title, value, icon: Icon, to }) => (
                  <Link key={title} to={to} className="group rounded-2xl border border-white/10 bg-[#111827]/85 px-4 py-3 text-left shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-indigo-400/40 hover:shadow-[0_12px_35px_rgba(99,102,241,0.12)] focus:outline-none focus:ring-2 focus:ring-indigo-400">
                    <Icon size={18} className="text-indigo-300 transition group-hover:text-violet-300" />
                    <p className="mt-2 text-lg font-semibold text-white">{value}</p>
                    <p className="text-sm text-slate-400">{title}</p>
                  </Link>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45 }}>
              <div id="resume-snapshot" className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827]/95 shadow-[0_25px_80px_rgba(0,0,0,0.4)] transition duration-300 hover:border-indigo-400/25 hover:shadow-[0_25px_85px_rgba(99,102,241,0.12)]">
                <div className="border-b border-white/10 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-indigo-300">Resume Snapshot</p>
                      <h2 className="text-xl font-semibold text-white">Everything you need in one place</h2>
                    </div>
                    <Link to="/dashboard/analysis" className="shrink-0 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-3 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-950/30 transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-indigo-300">
                      Live demo
                    </Link>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <Link to="/dashboard/analysis" className="block rounded-2xl border border-white/10 bg-slate-950/45 p-4 transition hover:border-indigo-400/30 hover:bg-slate-950/70 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-400">ATS Score</p>
                        <p className="text-3xl font-bold text-white">Real-time</p>
                      </div>
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border-[6px] border-indigo-400 border-r-violet-500 text-xs font-bold text-indigo-100">82</div>
                    </div>
                  </Link>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Link to="/dashboard/analysis" className="group rounded-2xl border border-white/10 bg-slate-950/35 p-4 transition hover:-translate-y-0.5 hover:border-indigo-400/35 hover:bg-slate-950/65 hover:shadow-[0_12px_35px_rgba(99,102,241,0.1)] focus:outline-none focus:ring-2 focus:ring-indigo-400">
                      <div className="flex items-center gap-2 text-indigo-300"><BarChart3 size={16} /> <span className="text-sm font-semibold">AI Insights</span><ArrowRight size={14} className="ml-auto opacity-0 transition group-hover:opacity-100" /></div>
                      <p className="mt-2 text-sm leading-6 text-slate-400">Suggested improvements for keywords, impact metrics, and clarity.</p>
                    </Link>
                    <Link to="/dashboard/interview" className="group rounded-2xl border border-white/10 bg-slate-950/35 p-4 transition hover:-translate-y-0.5 hover:border-violet-400/35 hover:bg-slate-950/65 hover:shadow-[0_12px_35px_rgba(124,58,237,0.1)] focus:outline-none focus:ring-2 focus:ring-violet-400">
                      <div className="flex items-center gap-2 text-violet-300"><Mic2 size={16} /> <span className="text-sm font-semibold">Interview Prep</span><ArrowRight size={14} className="ml-auto opacity-0 transition group-hover:opacity-100" /></div>
                      <p className="mt-2 text-sm leading-6 text-slate-400">Practice HR, technical, and behavioral questions in a focused studio.</p>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { title: 'Resume Intelligence', desc: 'Get an ATS-first breakdown of structure, keywords, and missing experience.', icon: ShieldCheck, to: '/dashboard/analysis' },
            { title: 'Career Matching', desc: 'Discover matching jobs with salary, required skills, and fit scores.', icon: Briefcase, to: '/dashboard/career-match' },
            { title: 'Interview Studio', desc: 'Practice tailored questions and build confidence before every interview.', icon: Mic2, to: '/dashboard/interview' },
          ].map(({ title, desc, icon: Icon, to }) => (
            <Link key={title} to={to} className="group rounded-3xl border border-white/10 bg-[#111827]/75 p-6 text-left shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-indigo-400/35 hover:bg-[#151d2d] hover:shadow-[0_18px_45px_rgba(99,102,241,0.11)] focus:outline-none focus:ring-2 focus:ring-indigo-400">
              <span className="inline-flex rounded-2xl border border-indigo-300/15 bg-indigo-400/10 p-3 text-indigo-300 transition group-hover:bg-indigo-400/20"><Icon size={18} /></span>
              <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{desc}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-300 opacity-0 transition group-hover:opacity-100">Explore <ArrowRight size={15} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-r from-[#141a2b] via-[#1a1730] to-[#111827] p-8 text-white shadow-[0_25px_80px_rgba(0,0,0,0.3)] sm:p-10">
          <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">Why professionals choose SkillBridge</p>
              <h2 className="mt-3 text-3xl font-bold">Build a tailored job search workflow that feels effortless.</h2>
              <p className="mt-3 text-slate-400">From resume optimization to roadmap planning, every experience is crafted to help you move faster and smarter.</p>
            </div>
            <Button variant="white" size="lg" onClick={() => navigate('/register')}>Create your free account</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
