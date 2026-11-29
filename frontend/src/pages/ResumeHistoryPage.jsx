import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowDown, ArrowUp, ArrowUpDown, Download, FileClock, FileText, Search, Trash2, TrendingUp } from 'lucide-react';
import { PageLoader } from '../components/ui/Loader';
import { deleteResume, getResumeHistory } from '../services/resumeService';

const PAGE_SIZE = 5;

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

const downloadReport = (resume) => {
  const report = [
    'SkillBridge Resume Analysis',
    `Resume: ${resume.originalFileName || 'Resume'}`,
    `Target role: ${resume.atsResult?.role || resume.targetRole || 'Not specified'}`,
    `ATS score: ${resume.atsResult?.atsScore ?? 'Not analyzed'}`,
    `Uploaded: ${formatDate(resume.uploadDate || resume.createdAt)}`,
  ].join('\n');
  const url = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${(resume.originalFileName || 'resume').replace(/\.[^.]+$/, '')}_report.txt`;
  anchor.click();
  URL.revokeObjectURL(url);
};

function SummaryCard({ label, value, note, icon: Icon, tone }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{note}</p>
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><Icon size={18} /></span>
      </div>
    </article>
  );
}

export default function ResumeHistoryPage() {
  const navigate = useNavigate();
  const [history, setHistory] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All roles');
  const [dateFilter, setDateFilter] = useState('Any time');
  const [sortDirection, setSortDirection] = useState('desc');
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState('');

  const loadHistory = async () => {
    setError('');
    try {
      const resumes = await getResumeHistory();
      setHistory(Array.isArray(resumes) ? resumes : []);
    } catch {
      setError('Resume history is unavailable right now. Please try again.');
      setHistory([]);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const roles = useMemo(() => ['All roles', ...new Set((history || []).map((item) => item.atsResult?.role || item.targetRole).filter(Boolean))], [history]);
  const stats = useMemo(() => {
    const scores = (history || []).map((item) => Number(item.atsResult?.atsScore)).filter(Number.isFinite);
    return {
      total: history?.length || 0,
      analyzed: scores.length,
      highest: scores.length ? Math.max(...scores) : 0,
      average: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0,
    };
  }, [history]);

  const filtered = useMemo(() => {
    const cutoff = dateFilter === 'Last 30 days' ? Date.now() - 30 * 86400000
      : dateFilter === 'Last 90 days' ? Date.now() - 90 * 86400000
        : dateFilter === 'This year' ? new Date(new Date().getFullYear(), 0, 1).getTime() : 0;
    return [...(history || [])]
      .filter((item) => {
        const name = (item.originalFileName || item.fileName || '').toLowerCase();
        const role = item.atsResult?.role || item.targetRole || '';
        const matchesSearch = !query.trim() || name.includes(query.trim().toLowerCase());
        const matchesRole = roleFilter === 'All roles' || role === roleFilter;
        const createdAt = new Date(item.uploadDate || item.createdAt || 0).getTime();
        const matchesDate = !cutoff || (Number.isFinite(createdAt) && createdAt >= cutoff);
        return matchesSearch && matchesRole && matchesDate;
      })
      .sort((left, right) => (Number(left.atsResult?.atsScore || -1) - Number(right.atsResult?.atsScore || -1)) * (sortDirection === 'asc' ? 1 : -1));
  }, [dateFilter, history, query, roleFilter, sortDirection]);

  useEffect(() => setPage(1), [dateFilter, query, roleFilter, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const chartData = [...(history || [])]
    .filter((item) => item.atsResult?.atsScore != null)
    .sort((left, right) => new Date(left.uploadDate || left.createdAt) - new Date(right.uploadDate || right.createdAt))
    .map((item) => ({
      date: formatDate(item.uploadDate || item.createdAt),
      score: Number(item.atsResult.atsScore),
    }));

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.originalFileName || item.fileName}" from your resume history?`)) return;
    setDeletingId(item._id);
    setError('');
    try {
      const updated = await deleteResume(item._id);
      setHistory(Array.isArray(updated) ? updated : (history || []).filter((resume) => resume._id !== item._id));
    } catch {
      setError('This resume could not be deleted. Please try again.');
    } finally {
      setDeletingId('');
    }
  };

  if (history === null) return <PageLoader />;

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Resume workspace</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Resume history</h1>
          <p className="mt-1.5 text-sm text-slate-500">Review earlier versions, compare ATS results, and revisit your analysis.</p>
        </div>
        <button type="button" onClick={() => navigate('/dashboard/upload')} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 px-4 text-sm font-semibold text-white transition hover:brightness-110">
          <FileText size={16} /> Analyze a resume
        </button>
      </div>

      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      <section className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <SummaryCard label="Total resumes" value={stats.total} note="Uploaded to your workspace" icon={FileText} tone="bg-blue-50 text-blue-700" />
        <SummaryCard label="Analyzed" value={stats.analyzed} note="With ATS results" icon={FileClock} tone="bg-teal-50 text-teal-700" />
        <SummaryCard label="Highest ATS score" value={`${stats.highest}%`} note="Your strongest version" icon={TrendingUp} tone="bg-violet-50 text-violet-700" />
        <SummaryCard label="Average ATS score" value={`${stats.average}%`} note="Across analyzed resumes" icon={ArrowUp} tone="bg-amber-50 text-amber-700" />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-violet-700">Improvement over time</p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">ATS score history</h2>
          </div>
          {chartData.length > 1 && (
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${chartData[chartData.length - 1].score >= chartData[0].score ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
              {chartData[chartData.length - 1].score >= chartData[0].score ? '+' : ''}{chartData[chartData.length - 1].score - chartData[0].score} pts
            </span>
          )}
        </div>
        {chartData.length ? (
          <div className="mt-4 h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <defs><linearGradient id="historyScore" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366f1" stopOpacity={0.24} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="#334155" strokeDasharray="4 5" vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} width={36} />
                <Tooltip contentStyle={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, backgroundColor: '#111827', color: '#f8fafc' }} formatter={(value) => [`${value}%`, 'ATS score']} />
                <Area type="monotone" dataKey="score" stroke="#6366f1" fill="url(#historyScore)" strokeWidth={2.5} dot={{ r: 3, fill: '#111827', stroke: '#a5b4fc', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="mt-5 rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">Analyze more than one resume to compare score improvements.</p>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3 p-5 sm:p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-blue-700">Your documents</p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">All resume versions</h2>
          </div>
          <span className="text-sm text-slate-500">{filtered.length} result{filtered.length === 1 ? '' : 's'}</span>
        </div>

        <div className="grid gap-3 px-5 pb-5 sm:grid-cols-3 sm:px-6">
          <label className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-blue-400">
            <Search size={16} className="shrink-0 text-slate-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search resume name" placeholder="Search resume name" className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" />
          </label>
          <select aria-label="Filter by job role" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-blue-400">
            {roles.map((role) => <option key={role}>{role}</option>)}
          </select>
          <select aria-label="Filter by upload date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-blue-400">
            {['Any time', 'Last 30 days', 'Last 90 days', 'This year'].map((date) => <option key={date}>{date}</option>)}
          </select>
        </div>

        {rows.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[840px] border-collapse text-left">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Resume name</th>
                    <th className="px-4 py-3">Target role</th>
                    <th className="px-4 py-3">
                      <button type="button" onClick={() => setSortDirection((value) => value === 'desc' ? 'asc' : 'desc')} className="inline-flex items-center gap-1.5">
                        ATS score {sortDirection === 'desc' ? <ArrowDown size={13} /> : sortDirection === 'asc' ? <ArrowUp size={13} /> : <ArrowUpDown size={13} />}
                      </button>
                    </th>
                    <th className="px-4 py-3">Upload date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((item) => {
                    const analyzed = Boolean(item.atsResult);
                    return (
                      <tr key={item._id} className="transition-colors hover:bg-slate-50/80">
                        <td className="px-6 py-3.5">
                          <span className="flex items-center gap-2.5">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><FileText size={16} /></span>
                            <span className="max-w-[230px] truncate text-sm font-semibold text-slate-800" title={item.originalFileName || item.fileName}>{item.originalFileName || item.fileName}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-sm text-slate-600">{item.atsResult?.role || item.targetRole || '—'}</td>
                        <td className="px-4 py-3.5 text-sm font-bold text-slate-800">{analyzed ? `${item.atsResult.atsScore}%` : '—'}</td>
                        <td className="px-4 py-3.5 text-sm text-slate-500">{formatDate(item.uploadDate || item.createdAt)}</td>
                        <td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${analyzed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{analyzed ? 'Analyzed' : 'Uploaded'}</span></td>
                        <td className="px-6 py-3.5">
                          <div className="flex justify-end gap-1">
                            <button type="button" onClick={() => navigate('/dashboard/analysis', { state: { resumeId: item._id } })} disabled={!analyzed} title="View analysis" className="rounded-lg p-2 text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:text-slate-300"><TrendingUp size={16} /></button>
                            <button type="button" onClick={() => downloadReport(item)} disabled={!analyzed} title="Download report" className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"><Download size={16} /></button>
                            <button type="button" onClick={() => handleDelete(item)} disabled={deletingId === item._id} title="Delete resume" className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 sm:px-6">
              <p className="text-xs text-slate-500">Showing {filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40">Previous</button>
                <button type="button" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={page >= totalPages} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40">Next</button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex min-h-60 flex-col items-center justify-center px-6 pb-8 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500"><FileClock size={22} /></span>
            <p className="mt-3 text-sm font-semibold text-slate-800">{history.length ? 'No resumes match these filters' : 'No resumes uploaded yet'}</p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">{history.length ? 'Try adjusting your search or filters.' : 'Upload your first resume to start tracking your ATS progress.'}</p>
            {!history.length && <button type="button" onClick={() => navigate('/dashboard/upload')} className="mt-4 rounded-lg bg-gradient-to-r from-primary-600 to-secondary-600 px-4 py-2 text-sm font-semibold text-white hover:brightness-110">Upload resume</button>}
          </div>
        )}
      </section>
    </div>
  );
}
