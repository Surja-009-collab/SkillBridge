import { ArrowLeft, BrainCircuit, Database, FileText, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const policySections = [
  {
    number: '01',
    title: 'Information We Collect',
    icon: FileText,
    paragraphs: [
      'SkillBridge collects information that you provide while using the application. This may include information submitted during account registration, login, profile creation, resume uploads, career preferences, interview practice, and career roadmap usage.',
      'The information collected depends on the features you choose to use. You can use the application without providing information for features you do not access.',
    ],
  },
  {
    number: '02',
    title: 'Account Information',
    icon: ShieldCheck,
    paragraphs: [
      'An account may include your name and email address. SkillBridge also processes your password to authenticate your account. Passwords are hashed by the application before they are stored; SkillBridge does not intentionally store plain-text passwords.',
    ],
  },
  {
    number: '03',
    title: 'Resume Information',
    icon: FileText,
    paragraphs: [
      'You may upload a resume for analysis. A resume can contain education, skills, work experience, projects, certifications, and contact information.',
      'Please review your resume before uploading it and avoid including sensitive personal information that is not necessary for career preparation.',
    ],
  },
  {
    number: '04',
    title: 'How We Use Information',
    icon: Database,
    paragraphs: [
      'SkillBridge uses submitted information to provide requested features, including resume analysis, skill recommendations, career matching, roadmap creation, interview preparation, account functionality, and saved history.',
    ],
  },
  {
    number: '05',
    title: 'AI-Powered Features',
    icon: BrainCircuit,
    paragraphs: [
      'SkillBridge may use AI-powered processing to analyze resume content and provide career, roadmap, interview, and skills-related suggestions. Relevant content may be sent to the AI service used by the application when required to provide these features.',
      'AI-generated recommendations are provided for educational and career preparation purposes and should be reviewed by the user. They may not always be complete, current, or accurate.',
    ],
  },
  {
    number: '06',
    title: 'Data Storage',
    icon: Database,
    paragraphs: [
      'Account and application data may be stored in the application database. Resume files may be stored by the application while they are available for analysis and history features.',
      'The application also uses browser local storage for authentication session information and temporary session storage for resume analysis results. These browser storage mechanisms can be cleared through your browser settings, though doing so may sign you out or remove temporary results.',
    ],
  },
  {
    number: '07',
    title: 'Data Security',
    icon: LockKeyhole,
    paragraphs: [
      'The application uses password hashing, authentication, authorization checks, and token-based sessions as part of its security controls. Security practices may vary by deployment environment, and no online system can be guaranteed to be completely secure.',
    ],
  },
  {
    number: '08',
    title: 'Data Sharing',
    icon: ShieldCheck,
    paragraphs: [
      'When you request an AI-powered feature, relevant resume or career information may be sent to the Gemini API to generate its result. Account and feature information is also stored as described below.',
      'Only submit information needed for the feature you choose to use.',
    ],
  },
  {
    number: '09',
    title: 'Your Choices',
    icon: FileText,
    paragraphs: [
      'You can update available profile and account information through the application. Resume records can be removed where the application provides a delete control.',
      'You can choose which features to use and what information to submit to them.',
    ],
  },
  {
    number: '10',
    title: 'Browser Storage',
    icon: Database,
    paragraphs: [
      'SkillBridge uses browser local storage for authentication tokens and saved user session data. It uses session storage for temporary resume analysis data during the upload and analysis flow. This page does not claim that SkillBridge uses advertising cookies.',
    ],
  },
  {
    number: '11',
    title: "Children's Privacy",
    icon: ShieldCheck,
    paragraphs: [
      'SkillBridge is a student project for career preparation. Do not submit another person’s personal information without permission.',
    ],
  },
  {
    number: '12',
    title: 'Changes to This Policy',
    icon: FileText,
    paragraphs: [
      'This Privacy Policy may be updated when the application, its features, or its data practices change. The updated version will be posted on this page with a revised date.',
    ],
  },
];

function PolicySection({ number, title, icon: Icon, paragraphs }) {
  return (
    <article className="group border-t border-white/10 py-8 first:border-t-0 first:pt-0 sm:py-10">
      <div className="grid gap-5 sm:grid-cols-[72px_1fr] sm:gap-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-400/10 text-indigo-300 transition group-hover:border-indigo-300/40 group-hover:bg-indigo-400/15">
          <Icon size={19} />
        </div>
        <div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold tracking-[0.18em] text-indigo-300">{number}</span>
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">{title}</h2>
          </div>
          <div className="mt-4 space-y-3 text-[15px] leading-7 text-slate-300">
            {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="relative mx-auto max-w-5xl px-4 pb-14 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:px-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-300 transition hover:text-violet-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-[#0B0F19]">
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <div className="mt-12 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200 shadow-sm">
              <ShieldCheck size={14} /> Trust & privacy
            </div>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">Privacy Policy</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">Your privacy matters to us. This Privacy Policy explains how SkillBridge collects, uses, stores, and protects your information.</p>
            <p className="mt-6 text-sm font-semibold text-slate-400">Last Updated: September 26, 2026</p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="rounded-[24px] border border-white/10 bg-[#111827] p-5 shadow-[0_18px_50px_rgba(0,0,0,0.25)] sm:p-8 lg:p-12">
          <div className="mb-10 rounded-2xl border border-indigo-400/15 bg-indigo-400/5 p-5 text-sm leading-6 text-slate-300 sm:p-6">
            This policy is written for the current SkillBridge application and may be refined as the project and its deployment practices evolve.
          </div>
          <div>
            {policySections.map((section) => <PolicySection key={section.number} {...section} />)}
          </div>
        </div>
      </main>
    </div>
  );
}
