export default function StatCard({ title, value, detail, icon: Icon, iconClass, trend, progress }) {
  const boundedProgress = Math.max(0, Math.min(Number(progress) || 0, 100));

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon size={20} strokeWidth={2} />
        </span>
      </div>
      <div className="mt-4 flex min-h-5 items-center justify-between gap-3">
        <p className="truncate text-xs text-slate-500" title={detail}>{detail}</p>
        {trend && <span className="shrink-0 text-[11px] font-semibold text-emerald-700">{trend}</span>}
      </div>
      {progress !== undefined && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={`${title} progress`} aria-valuenow={boundedProgress} aria-valuemin="0" aria-valuemax="100">
          <div className="h-full rounded-full bg-blue-600 transition-all duration-500" style={{ width: `${boundedProgress}%` }} />
        </div>
      )}
    </article>
  );
}
