import { ArrowDown, ArrowUp, ArrowUpDown, FileText, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

const formatDate = (date) => {
  if (!date) return '—';
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function RecentAnalysis({ analyses, searchQuery, onView, onViewAll }) {
  const [sort, setSort] = useState({ key: 'date', direction: 'desc' });
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const query = localSearch.trim().toLowerCase();
  useEffect(() => setLocalSearch(searchQuery), [searchQuery]);
  const visibleRows = useMemo(() => {
    const filtered = analyses.filter((item) => !query || item.name.toLowerCase().includes(query) || item.role.toLowerCase().includes(query));
    return [...filtered].sort((a, b) => {
      const left = a[sort.key] || '';
      const right = b[sort.key] || '';
      const result = sort.key === 'score' ? Number(left) - Number(right) : String(left).localeCompare(String(right));
      return sort.direction === 'asc' ? result : -result;
    }).slice(0, 5);
  }, [analyses, query, sort]);

  const updateSort = (key) => setSort((current) => ({
    key,
    direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
  }));
  const sortIcon = (key) => sort.key !== key ? <ArrowUpDown size={13} /> : sort.direction === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />;

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Resume workspace</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">Recent analysis</h2>
        </div>
        <button type="button" onClick={onViewAll} className="text-sm font-semibold text-blue-700 transition hover:text-blue-900">View all</button>
      </div>

      <div className="mx-5 mb-4 flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-50 sm:mx-6">
        <Search size={16} className="shrink-0 text-slate-400" />
        <input
          value={localSearch}
          onChange={(event) => setLocalSearch(event.target.value)}
          placeholder="Search resume or role"
          aria-label="Search resume analyses"
          className="w-full border-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
        />
      </div>

      {visibleRows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[690px] border-collapse text-left">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3"><button type="button" onClick={() => updateSort('name')} className="inline-flex items-center gap-1.5">Resume name {sortIcon('name')}</button></th>
                <th className="px-4 py-3"><button type="button" onClick={() => updateSort('role')} className="inline-flex items-center gap-1.5">Job role {sortIcon('role')}</button></th>
                <th className="px-4 py-3"><button type="button" onClick={() => updateSort('score')} className="inline-flex items-center gap-1.5">ATS score {sortIcon('score')}</button></th>
                <th className="px-4 py-3"><button type="button" onClick={() => updateSort('date')} className="inline-flex items-center gap-1.5">Analyzed {sortIcon('date')}</button></th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right"> </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRows.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-slate-50/80">
                  <td className="px-6 py-3.5">
                    <span className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><FileText size={15} /></span>
                      <span className="max-w-[210px] truncate text-sm font-semibold text-slate-800" title={item.name}>{item.name}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">{item.role}</td>
                  <td className="px-4 py-3.5">
                    {item.status === 'Analyzed'
                      ? <span className="text-sm font-bold text-slate-800">{item.score}%</span>
                      : <span className="text-sm text-slate-400">—</span>}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-500">{formatDate(item.date)}</td>
                  <td className="px-4 py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === 'Analyzed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{item.status}</span>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button type="button" onClick={() => onView(item)} className="text-xs font-semibold text-blue-700 hover:text-blue-900">View details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex min-h-56 flex-col items-center justify-center px-6 pb-8 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500"><FileText size={21} /></span>
          <p className="mt-3 text-sm font-semibold text-slate-800">{query ? 'No matching resumes' : 'No resume history yet'}</p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">{query ? 'Try another resume name or job role.' : 'Upload a resume to see your analysis history here.'}</p>
        </div>
      )}
    </section>
  );
}
