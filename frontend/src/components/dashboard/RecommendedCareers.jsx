import { ArrowUpRight, Check, X } from 'lucide-react';

export default function RecommendedCareers({ careers, onViewDetails }) {
  if (!careers.length) {
    return (
      <div className="rounded-xl bg-slate-50 px-5 py-8 text-center">
        <p className="text-sm font-semibold text-slate-700">No career matches yet</p>
        <p className="mt-1 text-xs text-slate-500">Analyze your resume to get recommendations tailored to your skills.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {careers.slice(0, 3).map((career) => (
        <article key={career.id} className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-200 hover:shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-slate-900">{career.title}</h3>
              <p className="mt-1 text-xs text-slate-500">Recommended career path</p>
            </div>
            <span className="shrink-0 rounded-lg bg-blue-50 px-2.5 py-1.5 text-sm font-bold text-blue-700">{career.match}%</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Matched skills</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {career.matchedSkills.length ? career.matchedSkills.slice(0, 3).map((skill) => (
                  <span key={skill} className="inline-flex max-w-full items-center gap-1 truncate rounded-md bg-emerald-50 px-1.5 py-1 text-[10px] font-medium text-emerald-700"><Check size={10} />{skill}</span>
                )) : <span className="text-xs text-slate-400">Based on your profile</span>}
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">To build next</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {career.missingSkills.length ? career.missingSkills.slice(0, 2).map((skill) => (
                  <span key={skill} className="inline-flex max-w-full items-center gap-1 truncate rounded-md bg-amber-50 px-1.5 py-1 text-[10px] font-medium text-amber-700"><X size={10} />{skill}</span>
                )) : <span className="text-xs text-slate-400">No gaps identified</span>}
              </div>
            </div>
          </div>
          <button type="button" onClick={onViewDetails} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900">
            View details <ArrowUpRight size={13} />
          </button>
        </article>
      ))}
    </div>
  );
}
