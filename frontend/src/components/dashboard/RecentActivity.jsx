import { ArrowRight, BriefcaseBusiness, FileCheck2, FileUp, Map, MessageSquareText, Sparkles } from 'lucide-react';

const activityIcons = {
  upload: FileUp,
  resume: FileUp,
  analysis: FileCheck2,
  career: BriefcaseBusiness,
  job: BriefcaseBusiness,
  interview: MessageSquareText,
  roadmap: Map,
  course: Sparkles,
};

const colorClasses = [
  'bg-blue-50 text-blue-700',
  'bg-teal-50 text-teal-700',
  'bg-violet-50 text-violet-700',
  'bg-amber-50 text-amber-700',
];

export default function RecentActivity({ activities, onViewAll }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">In the loop</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">Recent activity</h2>
        </div>
        <button type="button" onClick={onViewAll} aria-label="View all activity" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-blue-700">
          <ArrowRight size={17} />
        </button>
      </div>

      {activities.length ? (
        <div className="mt-5 space-y-4">
          {activities.slice(0, 5).map((activity, index) => {
            const Icon = activityIcons[String(activity.type).toLowerCase()] || Sparkles;
            return (
              <div key={activity.id} className="flex gap-3">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${colorClasses[index % colorClasses.length]}`}><Icon size={16} /></span>
                <div className="min-w-0 flex-1 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                  <p className="text-sm font-semibold leading-5 text-slate-800">{activity.title}</p>
                  {activity.description && <p className="mt-0.5 truncate text-xs text-slate-500">{activity.description}</p>}
                  <p className="mt-1 text-[11px] text-slate-400">{activity.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 rounded-xl bg-slate-50 px-4 py-8 text-center">
          <Sparkles className="mx-auto text-slate-400" size={20} />
          <p className="mt-2 text-sm font-medium text-slate-600">Your recent updates will show here.</p>
        </div>
      )}
    </section>
  );
}
