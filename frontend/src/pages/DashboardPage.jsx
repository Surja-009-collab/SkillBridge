import { ArrowRight, BriefcaseBusiness, FileText, Sparkles, Target, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AnalyticsChart from '../components/dashboard/AnalyticsChart';
import RecentActivity from '../components/dashboard/RecentActivity';
import RecentAnalysis from '../components/dashboard/RecentAnalysis';
import RecommendedCareers from '../components/dashboard/RecommendedCareers';
import SkillsChart from '../components/dashboard/SkillsChart';
import StatCard from '../components/dashboard/StatCard';
import { PageLoader } from '../components/ui/Loader';
import { useAuth } from '../context/AuthContext';
import { getDashboardOverview } from '../services/dashboardService';

const formatNumber = (value) => new Intl.NumberFormat().format(value || 0);

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('Monthly');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    let ignore = false;
    getDashboardOverview()
      .then((overview) => {
        if (!ignore) setData(overview);
      })
      .catch(() => {
        if (!ignore) setError('We couldn’t load your dashboard. Please refresh to try again.');
      });
    return () => { ignore = true; };
  }, []);

  if (!data && !error) return <PageLoader />;

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-100 bg-white px-6 py-10 text-center shadow-sm">
        <p className="font-semibold text-slate-900">{error}</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-800">
          Try again
        </button>
      </div>
    );
  }

  const stats = data.stats;
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';
  const averageAts = stats.averageAtsScore;

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 pb-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-700">
            <span className="h-2 w-2 rounded-full bg-teal-500" />
            YOUR CAREER OVERVIEW
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Welcome back, {firstName}</h1>
          <p className="mt-1.5 text-sm text-slate-500 sm:text-base">Here’s what’s happening with your career journey.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard/upload')}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-primary-100"
        >
          <FileText size={17} /> Analyze a resume
        </button>
      </section>

      <section aria-label="Career statistics" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          title="Total resumes analyzed"
          value={formatNumber(stats.totalResumes)}
          detail={stats.totalResumes ? `${stats.totalResumes} resume${stats.totalResumes === 1 ? '' : 's'} in your history` : 'Upload your first resume to begin'}
          icon={FileText}
          iconClass="bg-blue-50 text-blue-700"
          trend={stats.totalResumes ? 'Your profile is growing' : null}
        />
        <StatCard
          title="Average ATS score"
          value={`${averageAts}%`}
          detail={averageAts ? 'Across analyzed resumes' : 'Score appears after analysis'}
          icon={TrendingUp}
          iconClass="bg-teal-50 text-teal-700"
          progress={averageAts}
          trend={averageAts >= 75 ? 'Strong profile' : null}
        />
        <StatCard
          title="Career match"
          value={`${stats.careerMatch}%`}
          detail={stats.bestRole || 'Recommended job match'}
          icon={Target}
          iconClass="bg-violet-50 text-violet-700"
          progress={stats.careerMatch}
        />
        <StatCard
          title="Interview readiness"
          value={`${stats.interviewReadiness}%`}
          detail={`${formatNumber(stats.questionsPracticed)} questions practiced`}
          icon={BriefcaseBusiness}
          iconClass="bg-amber-50 text-amber-700"
          progress={stats.interviewReadiness}
        />
      </section>

      <section className="grid gap-5 2xl:grid-cols-[minmax(0,1.8fr)_minmax(310px,0.9fr)]">
        <AnalyticsChart data={data.analytics} period={period} onPeriodChange={setPeriod} />
        <SkillsChart data={data.skills} />
      </section>

      <section className="grid gap-5 2xl:grid-cols-[minmax(0,1.8fr)_minmax(310px,0.9fr)]">
        <RecentAnalysis
          analyses={data.analyses}
          searchQuery={searchParams.get('search') || ''}
          onView={(analysis) => navigate('/dashboard/analysis', { state: { resumeId: analysis.id } })}
          onViewAll={() => navigate('/dashboard/history')}
        />
        <RecentActivity
          activities={data.activities}
          onViewAll={() => navigate('/dashboard/notifications')}
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-700">A good next move</p>
            <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">Recommended for you</h2>
            <p className="mt-1 text-sm text-slate-500">Roles that align with your experience and skills.</p>
          </div>
          <button type="button" onClick={() => navigate('/dashboard/career-match')} className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800">
            Explore all matches <ArrowRight size={16} />
          </button>
        </div>
        <RecommendedCareers careers={data.careers} onViewDetails={() => navigate('/dashboard/career-match')} />
      </section>

      {!stats.totalResumes && (
        <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-blue-900">
          <Sparkles className="mt-0.5 shrink-0 text-blue-700" size={18} />
          <p><span className="font-semibold">Start with your resume.</span> Upload it to get your ATS score, tailored career matches, and a personalized roadmap.</p>
          <button type="button" onClick={() => navigate('/dashboard/upload')} className="ml-auto shrink-0 rounded-lg p-1 text-blue-700 hover:bg-blue-100" aria-label="Go to resume upload">
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
