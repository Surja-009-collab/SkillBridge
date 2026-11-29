import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Check,
  FileUp,
  Mic2,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const highlights = [
  {
    title: 'ATS score',
    value: '82',
    unit: '/100',
    detail: 'Know what to improve',
    icon: ShieldCheck,
    tint: 'from-violet-400/20 to-violet-400/5 text-violet-200 ring-violet-300/15',
    to: '/dashboard/analysis',
  },
  {
    title: 'Career match',
    value: '89',
    unit: '%',
    detail: 'Find roles that fit',
    icon: Briefcase,
    tint: 'from-cyan-400/20 to-cyan-400/5 text-cyan-200 ring-cyan-300/15',
    to: '/dashboard/career-match',
  },
  {
    title: 'Interview prep',
    value: '24',
    unit: '/30',
    detail: 'Build interview readiness',
    icon: Mic2,
    tint: 'from-amber-400/20 to-amber-400/5 text-amber-200 ring-amber-300/15',
    to: '/dashboard/interview',
  },
  {
    title: 'Learning',
    value: '7',
    unit: ' courses',
    detail: 'Keep growing your skills',
    icon: BookOpen,
    tint: 'from-emerald-400/20 to-emerald-400/5 text-emerald-200 ring-emerald-300/15',
    to: '/dashboard/roadmap',
  },
];

const workflow = [
  {
    number: '01',
    title: 'Make your resume work harder',
    description: 'Upload your resume and get a clear read on its strengths, structure, and ATS readiness.',
    icon: FileUp,
    to: '/dashboard/upload',
    label: 'Analyze your resume',
    tint: 'text-violet-200 bg-violet-400/10 ring-violet-300/15',
  },
  {
    number: '02',
    title: 'Find your next best-fit role',
    description: 'See how your experience lines up with real opportunities and which skills can close the gap.',
    icon: Target,
    to: '/dashboard/career-match',
    label: 'Explore career matches',
    tint: 'text-cyan-200 bg-cyan-400/10 ring-cyan-300/15',
  },
  {
    number: '03',
    title: 'Show up ready',
    description: 'Practice tailored interview questions and follow a learning path built around your goals.',
    icon: Mic2,
    to: '/dashboard/interview',
    label: 'Start preparing',
    tint: 'text-emerald-200 bg-emerald-400/10 ring-emerald-300/15',
  },
];

function HeroPreview() {
  const [activeTab, setActiveTab] = useState('resume');
  const isResumeTab = activeTab === 'resume';
  const score = isResumeTab ? 82 : 89;
  const insights = isResumeTab
    ? [
      { label: 'Experience alignment', value: 92 },
      { label: 'Keyword coverage', value: 78 },
      { label: 'Impact & clarity', value: 84 },
    ]
    : [
      { label: 'Required skills', value: 94 },
      { label: 'Experience fit', value: 86 },
      { label: 'Role alignment', value: 89 },
    ];

  return (
    <div className="relative mx-auto w-full max-w-[34rem] px-1 py-8 sm:px-7 sm:py-12">
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-16 top-0 z-10 hidden items-center gap-2 rounded-2xl border border-white/10 bg-[#15151d]/90 px-3 py-2.5 text-xs text-slate-200 shadow-xl shadow-black/30 backdrop-blur-xl sm:flex"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300">
          <Check size={15} />
        </span>
        Resume analyzed
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 22, rotate: 1.5 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.7, delay: 0.1, ease: 'easeOut' }}
        className="relative overflow-hidden rounded-[1.75rem] border border-white/[0.12] bg-[#111116]/90 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_0%,rgba(124,58,237,0.14),transparent_38%)]" />
        <div className="relative border-b border-white/[0.08] px-5 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400/20 to-indigo-500/10 text-violet-200 ring-1 ring-white/10">
                <Sparkles size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">SkillBridge AI</p>
                <p className="mt-0.5 text-xs text-slate-500">Career intelligence preview</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/15 bg-emerald-300/[0.07] px-2.5 py-1 text-[11px] font-medium text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.8)]" />
              Analysis complete
            </span>
          </div>
        </div>

        <div className="relative p-4 sm:p-6">
          <div className="flex rounded-xl border border-white/[0.08] bg-black/20 p-1" role="tablist" aria-label="Analysis preview">
            {[
              { id: 'resume', label: 'Resume score' },
              { id: 'match', label: 'Role match' },
            ].map(({ id, label }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                onClick={() => setActiveTab(id)}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 ${
                  activeTab === id
                    ? 'bg-white/[0.09] text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-[0.86fr_1.14fr] sm:items-center">
            <div className="flex items-center gap-4 sm:flex-col sm:items-center">
              <div
                className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full p-[5px] shadow-[0_0_32px_rgba(139,92,246,0.2)]"
                style={{
                  background: `conic-gradient(from 220deg, #a78bfa 0 ${score * 2.8}deg, rgba(255,255,255,0.08) ${score * 2.8}deg 280deg, transparent 280deg 360deg)`,
                }}
              >
                <div className="flex h-full w-full items-center justify-center rounded-full border border-white/[0.07] bg-[#111116]">
                  <div className="text-center">
                    <p className="text-2xl font-bold tracking-tight text-white">{score}</p>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">Score</p>
                  </div>
                </div>
              </div>
              <div className="sm:text-center">
                <p className="text-sm font-semibold text-white">{isResumeTab ? 'Strong foundation' : 'Great role fit'}</p>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  {isResumeTab ? 'Your experience is coming through.' : 'Your profile aligns with this role.'}
                </p>
                <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                  <ArrowUpRight size={13} /> {isResumeTab ? '+8 points' : 'Top match'}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {insights.map(({ label, value }) => (
                <div key={label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-400">{label}</span>
                    <span className="font-medium text-slate-200">{value}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                    <motion.div
                      key={`${activeTab}-${label}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${value}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className="h-full rounded-full bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-300"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-violet-300/10 bg-violet-300/[0.045] p-3.5">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-300/10 text-violet-200">
              <Sparkles size={14} />
            </div>
            <div>
              <p className="text-xs font-semibold text-violet-100">Your next best move</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                {isResumeTab
                  ? 'Add measurable outcomes to make your experience stand out.'
                  : 'Highlight your product strategy experience to strengthen this match.'}
              </p>
            </div>
          </div>
        </div>

        <div className="relative flex items-center justify-between border-t border-white/[0.08] px-5 py-3.5 sm:px-6">
          <span className="text-[11px] text-slate-500">Sample dashboard preview</span>
          <Link to="/dashboard/analysis" className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-200 transition hover:text-cyan-200">
            Explore your dashboard <ArrowRight size={13} />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden pb-12 pt-28 sm:pb-16 sm:pt-32 lg:pb-20 lg:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_18%,rgba(124,58,237,0.2),transparent_37%),radial-gradient(ellipse_at_77%_32%,rgba(79,70,229,0.16),transparent_34%),radial-gradient(ellipse_at_70%_75%,rgba(6,182,212,0.07),transparent_35%)]" />
        <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_72%)]" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 sm:px-6 lg:grid-cols-[0.94fr_1.06fr] lg:gap-10 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative z-10 max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-300/15 bg-white/[0.035] px-3.5 py-2 text-xs font-medium text-violet-100 shadow-[0_0_32px_rgba(124,58,237,0.12)] backdrop-blur-xl sm:text-sm">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-violet-300/10 text-violet-200">
              <Sparkles size={12} />
            </span>
            Your AI-powered career copilot
            <span className="h-1 w-1 rounded-full bg-violet-300" />
            Built for your next move
          </div>

          <h1 className="mt-7 max-w-[13ch] text-[2.75rem] font-semibold leading-[1.04] tracking-[-0.055em] text-white sm:text-6xl lg:text-[4.25rem] xl:text-[4.75rem]">
            Land your next role with{' '}
            <span className="bg-gradient-to-r from-violet-300 via-purple-300 to-cyan-200 bg-clip-text text-transparent">
              clarity and confidence.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
            Turn your experience into a smarter job search. Get resume feedback, discover roles that fit, and prepare for the conversations that move you forward.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/register"
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-violet-500 to-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_0_1px_rgba(196,181,253,0.2),0_10px_36px_rgba(124,58,237,0.34)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(196,181,253,0.35),0_14px_44px_rgba(124,58,237,0.48)] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b]"
            >
              Start free <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <button
              type="button"
              onClick={() => document.getElementById('resume-snapshot')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.025] px-6 py-3 text-sm font-semibold text-slate-200 transition duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
            >
              <Play size={15} className="fill-current" /> Watch demo
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5"><Check size={13} className="text-emerald-300" /> Free to get started</span>
            <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />
            <span>No credit card required</span>
          </div>
        </motion.div>

        <div id="resume-snapshot" className="scroll-mt-24">
          <HeroPreview />
        </div>
      </div>
    </section>
  );
}

function StatsGrid() {
  return (
    <section id="platform" className="relative scroll-mt-24 pb-20 pt-1 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-2 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-200/80">Your career, in focus</p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">One workspace. A clearer next step.</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-slate-500">A few ways SkillBridge helps you move from “what now?” to a plan.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map(({ title, value, unit, detail, icon: Icon, tint, to }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: index * 0.06 }}
            >
              <Link
                to={to}
                className="group block h-full rounded-2xl border border-white/[0.09] bg-white/[0.035] p-4 shadow-[0_12px_40px_rgba(0,0,0,0.12)] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-white/[0.16] hover:bg-white/[0.06] hover:shadow-[0_18px_48px_rgba(124,58,237,0.12)] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ring-1 ${tint}`}>
                    <Icon size={18} />
                  </span>
                  <ArrowUpRight size={16} className="text-slate-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-300" />
                </div>
                <p className="mt-5 text-2xl font-semibold tracking-tight text-white">
                  {value}<span className="text-base font-medium text-slate-400">{unit}</span>
                </p>
                <p className="mt-1 text-sm font-medium text-slate-200">{title}</p>
                <p className="mt-1 text-xs text-slate-500">{detail}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative scroll-mt-24 border-t border-white/[0.06] py-20 sm:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(79,70,229,0.09),transparent_55%)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-200/80">How it works</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
            From potential to <span className="text-slate-400">your next move.</span>
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-400 sm:text-base">
            A practical, personal workflow to help you navigate every step of your job search.
          </p>
        </div>

        <div className="relative mt-12 grid gap-4 md:grid-cols-3 md:gap-5">
          <div aria-hidden="true" className="absolute left-[17%] right-[17%] top-8 hidden border-t border-dashed border-white/10 md:block" />
          {workflow.map(({ number, title, description, icon: Icon, to, label, tint }, index) => (
            <motion.div
              key={number}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="relative"
            >
              <div className="h-full rounded-2xl border border-white/[0.08] bg-[#101014]/70 p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-300/20 hover:bg-[#14141b]/90 sm:p-6">
                <div className="relative z-10 flex items-center justify-between">
                  <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${tint}`}>
                    <Icon size={20} />
                  </span>
                  <span className="font-mono text-xs tracking-[0.18em] text-slate-600">{number}</span>
                </div>
                <h3 className="mt-6 text-lg font-semibold tracking-tight text-white">{title}</h3>
                <p className="mt-2 min-h-[4.5rem] text-sm leading-6 text-slate-400">{description}</p>
                <Link to={to} className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-violet-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300">
                  {label} <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-2xl border border-white/[0.08] bg-gradient-to-r from-violet-400/[0.07] via-white/[0.025] to-cyan-400/[0.06] p-5 sm:flex-row sm:px-7">
          <div>
            <p className="text-base font-semibold text-white">Ready to make your next move?</p>
            <p className="mt-1 text-sm text-slate-400">Build your free SkillBridge profile in minutes.</p>
          </div>
          <Link to="/register" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#111116] transition hover:bg-violet-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b] sm:w-auto">
            Get started <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#09090b] text-slate-100">
      <HeroSection />
      <StatsGrid />
      <HowItWorksSection />
      <div className="h-8 border-t border-white/[0.04]" />
    </div>
  );
}
