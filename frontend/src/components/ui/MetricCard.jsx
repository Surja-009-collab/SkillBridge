import { cn } from '../../utils/helpers';

const accentStyles = {
  primary: 'border-primary-100 bg-primary-50 text-primary-700',
  secondary: 'border-secondary-100 bg-secondary-50 text-secondary-700',
  success: 'border-emerald-100 bg-emerald-50 text-emerald-700',
  warning: 'border-amber-100 bg-amber-50 text-amber-700',
  slate: 'border-slate-200 bg-slate-50 text-slate-700',
};

export default function MetricCard({ title, value, subtitle, accent = 'primary', icon: Icon, className = '' }) {
  return (
    <div className={cn('rounded-2xl border p-4 shadow-sm', accentStyles[accent] || accentStyles.primary, className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
          {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
        </div>
        {Icon && (
          <div className="rounded-xl bg-white/70 p-2">
            <Icon size={18} />
          </div>
        )}
      </div>
    </div>
  );
}
