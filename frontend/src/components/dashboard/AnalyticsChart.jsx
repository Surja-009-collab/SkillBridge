import { useMemo, useState } from 'react';
import { Activity, FileText, MessageSquareText } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const series = [
  { key: 'ats', label: 'ATS score', color: '#6366f1', icon: Activity },
  { key: 'resumes', label: 'Resume analysis', color: '#10b981', icon: FileText },
  { key: 'practice', label: 'Interview practice', color: '#7c3aed', icon: MessageSquareText },
];

export default function AnalyticsChart({ data, period, onPeriodChange }) {
  const [visible, setVisible] = useState(['ats', 'resumes', 'practice']);
  const chartData = useMemo(() => data?.[period] || [], [data, period]);
  const toggleSeries = (key) => {
    setVisible((current) => current.includes(key)
      ? current.filter((item) => item !== key)
      : [...current, key]);
  };

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Your progress</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">Career analytics</h2>
          <p className="mt-1 text-sm text-slate-500">A closer look at your preparation over time.</p>
        </div>
        <div className="flex rounded-xl bg-slate-100 p-1" aria-label="Chart date range">
          {['Weekly', 'Monthly', 'Yearly'].map((option) => (
            <button
              type="button"
              key={option}
              onClick={() => onPeriodChange(option)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${period === option ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              aria-pressed={period === option}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
        {series.map(({ key, label, color, icon: Icon }) => (
          <button key={key} type="button" onClick={() => toggleSeries(key)} className={`inline-flex items-center gap-2 text-xs font-medium transition ${visible.includes(key) ? 'text-slate-600' : 'text-slate-400'}`} aria-pressed={visible.includes(key)}>
            <span className="flex h-5 w-5 items-center justify-center rounded-md" style={{ backgroundColor: `${color}14`, color }}>
              <Icon size={13} />
            </span>
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke="#334155" strokeDasharray="4 5" vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} dy={9} />
            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} width={36} />
            <Tooltip
              contentStyle={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, backgroundColor: '#111827', color: '#f8fafc', boxShadow: '0 8px 24px rgba(0, 0, 0, .28)' }}
              labelStyle={{ color: '#f8fafc', fontWeight: 600, marginBottom: 4 }}
            />
            {series.map(({ key, label, color }) => visible.includes(key) && (
              <Line key={key} type="monotone" dataKey={key} name={label} stroke={color} strokeWidth={2.5} dot={{ r: 3, strokeWidth: 2, fill: '#111827' }} activeDot={{ r: 5, strokeWidth: 0 }} connectNulls />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
