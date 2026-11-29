import { AlertTriangle, ArrowRight, CheckCircle2, Download, Sparkles, Target, TrendingUp, UploadCloud } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { SkillBreakdownChart } from '../components/ui/Charts';
import { PageLoader } from '../components/ui/Loader';
import MetricCard from '../components/ui/MetricCard';
import { CircularProgress } from '../components/ui/Progress';
import { generateResumeSuggestions } from '../services/aiService';
import { getResumeHistory } from '../services/resumeService';
import { buildAnalysis } from '../utils/buildAnalysis';

export default function ResumeAnalysisPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const requestedId = location.state?.resumeId;

    // A fresh upload flow stashes the built analysis in sessionStorage — use it
    // unless the user explicitly navigated here to view a specific past resume.
    const stored = sessionStorage.getItem('skillbridge_resume_analysis');
    if (stored && !requestedId) {
      try {
        setData(JSON.parse(stored));
        return;
      } catch {
        // fall through to fetching real data below
      }
    }

    getResumeHistory()
      .then(async (resumes) => {
        const resume = requestedId
          ? resumes.find((r) => r._id === requestedId)
          : resumes[0];

        if (!resume || !resume.atsResult) {
          setNotFound(true);
          return;
        }

        let suggestions = [];
        try {
          const suggestRes = await generateResumeSuggestions({
            resumeText: JSON.stringify(resume.parsedData || {}),
            targetRole: resume.atsResult.role,
          });
          suggestions = suggestRes.data?.data?.suggestions || [];
        } catch {
          // Non-fatal — show the rest of the analysis without AI suggestions.
        }

        setData(buildAnalysis({ resume, suggestions }));
      })
      .catch(() => setError('Unable to load resume analysis right now.'));
  }, [location.state]);

  if (notFound) {
    return (
      <Card className="p-10 text-center">
        <p className="text-lg font-semibold text-slate-900">No analyzed resume yet</p>
        <p className="mt-2 text-sm text-slate-600">Upload a resume to get your ATS score, skill gaps, and AI suggestions.</p>
        <Button className="mt-6" icon={UploadCloud} onClick={() => navigate('/dashboard/upload')}>Upload resume</Button>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-10 text-center">
        <p className="text-lg font-semibold text-slate-900">{error}</p>
      </Card>
    );
  }

  if (!data) return <PageLoader />;

  const handleDownload = () => {
    const report = `SkillBridge Resume Report\nFile: ${data.fileName}\nTarget Role: ${data.targetRole}\nATS Score: ${data.atsScore}/100\nResume Strength: ${data.resumeStrength}/100\nSkills Found: ${data.skillsFound.join(', ')}\nMissing Skills: ${data.missingSkills.join(', ')}`;
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${data.fileName.replace(/\.[^.]+$/, '')}_report.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Resume workspace</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Resume analysis</h1>
          <p className="mt-1.5 text-sm text-slate-500">Results for <span className="font-semibold text-slate-700">{data.targetRole}</span> · {data.fileName}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" icon={UploadCloud} onClick={() => navigate('/dashboard/upload')}>Analyze another resume</Button>
          <Button icon={Download} onClick={handleDownload}>Download report</Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Applicant tracking score</p>
              <h2 className="text-2xl font-bold text-slate-900">{data.atsScore}/100</h2>
            </div>
            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${data.atsScore >= 70 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{data.scoreLabel}</span>
          </div>
          <div className="mt-8 flex justify-center">
            <CircularProgress value={data.atsScore} size={160} color="#6366f1">
              <div className="text-center">
                <p className="text-4xl font-bold text-slate-900">{data.atsScore}</p>
                <p className="text-sm text-slate-500">ATS score</p>
              </div>
            </CircularProgress>
          </div>
          <p className="mx-auto mt-4 max-w-sm text-center text-sm leading-6 text-slate-500">
            Your score reflects how closely the skills extracted from this resume match the requirements for {data.targetRole}.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <MetricCard title="Resume strength" value={`${data.resumeStrength}/100`} subtitle="Overall consistency" accent="secondary" />
            <MetricCard title="File" value={data.fileType} subtitle={data.fileName} accent="success" />
          </div>
        </Card>

        <Card className="p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-violet-700">Score breakdown</p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">Resume quality indicators</h2>
            </div>
          </div>
          <div className="mt-2">
            <SkillBreakdownChart data={data.breakdown} />
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-500" />
            <h2 className="text-xl font-semibold text-slate-900">Strengths</h2>
          </div>
          <div className="mt-5 space-y-3">
            {!data.strengths.length && <p className="text-sm text-slate-500">No specific strengths identified yet.</p>}
            {data.strengths.map((item) => (
              <div key={item} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">{item}</div>
            ))}
          </div>
        </Card>
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-500" />
            <h2 className="text-xl font-semibold text-slate-900">Weaknesses</h2>
          </div>
          <div className="mt-5 space-y-3">
            {!data.weaknesses.length && <p className="text-sm text-slate-500">No gaps detected.</p>}
            {data.weaknesses.map((item) => (
              <div key={item} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">{item}</div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Target size={18} className="text-primary-600" />
            <h2 className="text-lg font-bold text-slate-900">Skills analysis</h2>
          </div>
          <div className="mt-5 space-y-4">
            {data.skillGroups.map((group) => (
              <div key={group.name}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{group.name}</p>
                <div className="flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span key={skill} className={`rounded-full px-3 py-1 text-xs font-medium ${data.matchedSkills.includes(skill) ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>{skill}</span>
                  ))}
                </div>
              </div>
            ))}
            {!data.skillGroups.length && <p className="text-sm text-slate-500">Skills will appear once extracted from the resume.</p>}
          </div>
          <div className="mt-8">
            <h3 className="text-base font-bold text-slate-900">Skills to strengthen</h3>
            <div className="mt-4 space-y-3">
              {!data.missingSkills.length && <p className="text-sm text-slate-500">No missing skills for this role.</p>}
              {data.missingSkills.map((skill, index) => (
                <div key={skill} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                  <span className="text-sm text-slate-700">{skill}</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${index < 3 ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{index < 3 ? 'High priority' : 'Recommended'}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-secondary-600" />
            <h2 className="text-xl font-semibold text-slate-900">Keyword match</h2>
          </div>
          <div className="mt-5 space-y-4">
            {data.keywordMatch.map((item) => (
              <div key={item.keyword}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{item.keyword}</span>
                  <span className="text-slate-500">{item.match}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-gradient-to-r from-primary-600 to-secondary-600" style={{ width: `${item.match}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-primary-600" />
          <h2 className="text-lg font-bold text-slate-900">AI improvement suggestions</h2>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {!data.aiSuggestions.length && <p className="text-sm text-slate-500">No AI suggestions available right now.</p>}
          {data.aiSuggestions.map((item) => (
            <div key={item.suggestion} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary-600">{item.category}</p>
              <p className="mt-3 text-sm leading-6 text-slate-600">{item.suggestion}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <Button variant="outline" icon={UploadCloud} onClick={() => navigate('/dashboard/upload')}>Analyze another resume</Button>
          <Button icon={ArrowRight} onClick={() => navigate('/dashboard/career-match')}>View career recommendations</Button>
        </div>
      </Card>
    </div>
  );
}
