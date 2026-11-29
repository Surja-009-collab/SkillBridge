import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Sparkles } from 'lucide-react';

export default function SkillsChart({ data }) {
  const total = data.reduce((sum, skill) => sum + skill.value, 0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">Your profile</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">Skills distribution</h2>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700"><Sparkles size={17} /></span>
      </div>

      {data.length ? (
        <>
          <div className="relative mx-auto mt-2 h-[190px] max-w-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={84} paddingAngle={4} stroke="none">
                  {data.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value}%`, name]} contentStyle={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, backgroundColor: '#111827', color: '#f8fafc' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-900">{total}%</span>
              <span className="text-xs text-slate-500">skill profile</span>
            </div>
          </div>
          <ul className="mt-3 space-y-3">
            {data.map((skill) => (
              <li key={skill.name} className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: skill.color }} />
                  <span className="truncate">{skill.name}</span>
                </span>
                <span className="text-sm font-semibold text-slate-800">{skill.value}%</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="mt-6 flex min-h-52 flex-col items-center justify-center rounded-xl bg-slate-50 px-5 text-center">
          <Sparkles className="text-slate-400" size={22} />
          <p className="mt-3 text-sm font-semibold text-slate-700">Your skills map will appear here</p>
          <p className="mt-1 text-xs text-slate-500">Analyze a resume to discover your skill mix.</p>
        </div>
      )}
    </section>
  );
}
