import { ArrowLeft, BrainCircuit, FileCheck2, Gavel, Link2, LockKeyhole, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const termsSections = [
  {
    number: '01',
    title: 'Acceptance of Terms',
    icon: FileCheck2,
    paragraphs: [
      'By accessing or using SkillBridge, you agree to follow these Terms of Service. If you do not agree with these terms, please do not use the application.',
      'These terms apply to the SkillBridge website, account features, resume tools, career preparation features, and related application functionality.',
    ],
  },
  {
    number: '02',
    title: 'About SkillBridge',
    icon: Sparkles,
    paragraphs: [
      'SkillBridge provides educational and career preparation tools, including resume analysis, career matching, skill recommendations, career roadmaps, interview preparation, and related career guidance.',
      'The available features may change as the student project is developed and improved.',
    ],
  },
  {
    number: '03',
    title: 'User Accounts',
    icon: LockKeyhole,
    paragraphs: [
      'You are responsible for providing accurate information when creating or updating an account. You are also responsible for protecting your login credentials and should not share them with another person.',
      'If you believe someone has accessed your account without permission, secure your credentials and stop using the affected session.',
    ],
  },
  {
    number: '04',
    title: 'Resume Uploads and Content',
    icon: FileCheck2,
    paragraphs: [
      'You are responsible for the information contained in any resume or other content you submit. You should have the right to upload and use the documents you provide to SkillBridge.',
      'Avoid uploading confidential or sensitive information that is not necessary for resume analysis or career preparation. You remain responsible for reviewing your content before submitting it.',
    ],
  },
  {
    number: '05',
    title: 'AI-Generated Recommendations',
    icon: BrainCircuit,
    paragraphs: [
      'SkillBridge may provide AI-generated resume suggestions, skill suggestions, career recommendations, interview questions, interview answer suggestions, and roadmap content.',
      'These results are intended for educational and career preparation purposes. You should independently evaluate recommendations before relying on them. SkillBridge does not guarantee employment, interviews, job offers, salary, or any particular career outcome.',
    ],
  },
  {
    number: '06',
    title: 'Acceptable Use',
    icon: ShieldCheck,
    paragraphs: [
      'You must use SkillBridge only for lawful and appropriate purposes. You must not attempt unauthorized access, abuse the platform, upload malicious files, disrupt services, use another person’s account, upload unlawful content, or bypass authentication or security controls.',
      'SkillBridge may restrict access to features when necessary to protect users, the application, or its services.',
    ],
  },
  {
    number: '07',
    title: 'Intellectual Property',
    icon: Gavel,
    paragraphs: [
      'The SkillBridge interface, branding, website design, original application code, and original application content belong to the project or its respective creators. These materials may not be copied, republished, or reused in a way that suggests unauthorized affiliation.',
      'Your uploaded resumes and personal content remain your responsibility, subject to the application’s processing and storage practices described in the Privacy Policy.',
    ],
  },
  {
    number: '08',
    title: 'Third-Party Services',
    icon: Link2,
    paragraphs: [
      'SkillBridge uses the Gemini API to provide AI-powered features. The application also relies on a database to store account and application data. These services may have their own terms and privacy practices.',
    ],
  },
  {
    number: '09',
    title: 'Availability and Changes',
    icon: Sparkles,
    paragraphs: [
      'SkillBridge may be updated, modified, temporarily unavailable, or discontinued as the project changes. We do not guarantee uninterrupted availability or that every feature will remain available.',
      'Features, routes, integrations, and content may change without notice when needed for development, maintenance, or improvement.',
    ],
  },
  {
    number: '10',
    title: 'Disclaimer',
    icon: ShieldCheck,
    paragraphs: [
      'SkillBridge provides career preparation and educational assistance. Its analysis, suggestions, matching results, and interview content are provided as guidance and may be incomplete or inaccurate.',
      'SkillBridge does not guarantee employment, interviews, job offers, salary, or specific career outcomes. You are responsible for deciding how to use and verify information provided by the application.',
    ],
  },
  {
    number: '11',
    title: 'Limitation of Liability',
    icon: Gavel,
    paragraphs: [
      'To the extent permitted by applicable law, SkillBridge and its project contributors are not responsible for losses or outcomes resulting from reliance on AI-generated suggestions, user-provided content, external websites, service interruptions, or use of the application.',
      'This section is intended as a clear project-level limitation and does not remove rights that cannot legally be excluded.',
    ],
  },
  {
    number: '12',
    title: 'Changes to These Terms',
    icon: FileCheck2,
    paragraphs: [
      'These Terms of Service may be updated when SkillBridge, its features, or its operating practices change. The updated version will be posted on this page with a revised date. Continuing to use SkillBridge after an update means you accept the updated terms.',
    ],
  },
];

function TermsSection({ number, title, icon: Icon, paragraphs }) {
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

export default function TermsOfServicePage() {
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
              <FileCheck2 size={14} /> SkillBridge terms
            </div>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">Terms of Service</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">Please read these terms carefully before using SkillBridge.</p>
            <p className="mt-6 text-sm font-semibold text-slate-400">Last Updated: September 26, 2026</p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="rounded-[24px] border border-white/10 bg-[#111827] p-5 shadow-[0_18px_50px_rgba(0,0,0,0.25)] sm:p-8 lg:p-12">
          <div className="mb-10 rounded-2xl border border-indigo-400/15 bg-indigo-400/5 p-5 text-sm leading-6 text-slate-300 sm:p-6">
            These terms are written for the current SkillBridge student project and may be refined as the application and its practices evolve.
          </div>
          <div>
            {termsSections.map((section) => <TermsSection key={section.number} {...section} />)}
          </div>
        </div>
      </main>
    </div>
  );
}
