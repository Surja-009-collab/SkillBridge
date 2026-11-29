import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { PageLoader } from '../components/ui/Loader';
import { getInterviewDashboard } from '../services/aiService';

export default function InterviewDashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    getInterviewDashboard().then((res) => {
      if (ignore) return;
      setData(res.data?.data || res.data || {});
    }).catch(() => setError('Unable to load dashboard'));
    return () => { ignore = true; };
  }, []);

  if (!data && !error) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Interview</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Interview dashboard</h1>
        </div>
        <Button
          onClick={() =>
            data?.recent?.[0]
              ? navigate('/dashboard/interview', {
                  state: {
                    practiceQuestion: {
                      question: data.recent[0].question,
                      category: data.recent[0].category,
                      difficulty: data.recent[0].difficulty,
                      expectedAnswer: data.recent[0].expectedAnswer,
                    },
                  },
                })
              : navigate('/dashboard/interview')
          }
        >
          Continue Practice
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-4">
          <p className="text-sm text-slate-500">Total practiced</p>
          <p className="mt-2 text-2xl font-bold">{data.totalPracticed || 0}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-slate-500">Questions completed</p>
          <p className="mt-2 text-2xl font-bold">{data.completed || 0}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-slate-500">Saved questions</p>
          <p className="mt-2 text-2xl font-bold">{data.savedCount || 0}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-slate-500">Average score</p>
          <p className="mt-2 text-2xl font-bold">{Math.round((data.avgScore || 0) * 10) / 10}/10</p>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-slate-900">Progress by category</h2>
        <div className="mt-4 space-y-3">
          {(data.byCategory || []).length === 0 && <div className="text-sm text-slate-500">Practice a few questions to see category progress.</div>}
          {(data.byCategory || []).map((c) => (
            <div key={c._id || 'uncategorized'}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">{c._id || 'Uncategorized'}</span>
                <span className="text-slate-500">{c.count} practiced • avg {Math.round((c.avgScore || 0) * 10) / 10}/10</span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-primary-600" style={{ width: `${Math.min(100, ((c.avgScore || 0) / 10) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-slate-900">Weak topics</h2>
        <div className="mt-4 space-y-2">
          {(data.weak || []).length === 0 && <div className="text-sm text-slate-500">No weak topics identified yet.</div>}
          {(data.weak || []).map((w) => (
            <div key={w.category} className="flex items-center justify-between">
              <div className="text-sm text-slate-700">{w.category}</div>
              <div className="text-sm text-slate-500">Avg: {Math.round((w.avgScore || 0) * 10) / 10}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-slate-900">Recently practiced</h2>
        <div className="mt-4 space-y-3">
          {(data.recent || []).length === 0 && <div className="text-sm text-slate-500">Nothing practiced yet — head to Interview Studio to get started.</div>}
          {(data.recent || []).map((r) => (
            <div key={r._id} className="flex items-center justify-between gap-3 rounded-xl bg-white p-3 border border-slate-100">
              <div>
                <div className="font-semibold text-slate-900">{r.question}</div>
                <div className="text-xs text-slate-500">{r.category} • {r.difficulty} • {new Date(r.createdAt).toLocaleString()} {r.score != null ? `• Score ${r.score}/10` : ''}</div>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  navigate('/dashboard/interview', {
                    state: {
                      practiceQuestion: {
                        question: r.question,
                        category: r.category,
                        difficulty: r.difficulty,
                        expectedAnswer: r.expectedAnswer,
                      },
                    },
                  })
                }
              >
                Practice again
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
