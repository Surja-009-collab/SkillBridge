import {
    BarChart3,
    Bookmark,
    CheckCircle2,
    Clock3,
    History,
    ListChecks,
    PlayCircle,
    Search,
    Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import InterviewQuestionCard from '../components/ui/InterviewQuestionCard';
import { PageLoader } from '../components/ui/Loader';
import RoleCombobox from '../components/shared/RoleCombobox';
import {
    generateQuestions,
    getInterviewStats,
    getPracticeHistory,
    getSavedQuestions,
    recordPractice,
    removeSavedQuestion,
    saveQuestion,
} from '../services/interviewService';

const CATEGORY_TO_TAB = { hr: 'hr', technical: 'technical', project: 'project', behavioral: 'behavioral', coding: 'coding' };
const categoryTabs = [
  { key: 'hr', label: 'HR' },
  { key: 'technical', label: 'Technical' },
  { key: 'project', label: 'Project-Based' },
  { key: 'behavioral', label: 'Behavioral' },
  { key: 'coding', label: 'Coding' },
];
const viewTabs = [
  { key: 'all', label: 'All Questions', icon: ListChecks },
  { key: 'saved', label: 'Saved Questions', icon: Bookmark },
  { key: 'history', label: 'Practice History', icon: History },
];

const resolveTab = (category = '') => CATEGORY_TO_TAB[category.toLowerCase()] || 'hr';

const toObjects = (arr, prefix, category) => (Array.isArray(arr) ? arr : []).map((q, i) => ({
  id: `${prefix}_${Date.now()}_${i + 1}`,
  question: typeof q === 'string' ? q : q.question || '',
  difficulty: typeof q === 'object' && q.difficulty ? q.difficulty : 'Medium',
  category,
  expectedAnswer: typeof q === 'object' && q.expectedAnswer
    ? q.expectedAnswer
    : `${category === 'Coding' ? 'Outline a clear algorithm for this problem, explain its time and space complexity, and discuss important edge cases: ' : 'Address the question directly, provide a concrete example, and explain the outcome or lesson: '}${typeof q === 'string' ? q : q.question || 'the prompt'}`,
  saved: false,
  practiced: false,
}));

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <Card className="relative overflow-hidden p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className={`absolute inset-y-0 left-0 w-1 ${accent}`} />
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className="rounded-2xl bg-primary-50 p-3 text-primary-600"><Icon size={22} /></div>
      </div>
    </Card>
  );
}

const normaliseQuestions = (rawData) => ({
  hr: toObjects(rawData?.hrQuestions, 'hr', 'HR'),
  technical: toObjects(rawData?.technicalQuestions, 'tech', 'Technical'),
  project: toObjects(rawData?.projectQuestions, 'proj', 'Project'),
  behavioral: toObjects(rawData?.behavioralQuestions, 'beh', 'Behavioral'),
  coding: toObjects(rawData?.codingQuestions, 'code', 'Coding'),
});

const savedRecordToItem = (record) => ({
  id: record._id,
  savedRecordId: record._id,
  question: record.question,
  category: record.category || 'Interview',
  difficulty: record.difficulty || 'Medium',
  expectedAnswer: record.expectedAnswer || '',
  saved: true,
  practiced: false,
});

function HistoryItem({ item, onPractice }) {
  const [expanded, setExpanded] = useState(false);
  const date = item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Date unavailable';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-primary-600">
            <span>{item.category || 'Interview'}</span><span className="text-slate-300">•</span><span className="font-normal text-slate-500">{date}</span>
          </div>
          <h3 className="mt-2 text-base font-semibold leading-6 text-slate-900">{item.question}</h3>
          <p className="mt-1 text-xs text-slate-500">{item.attempts || 1} attempt{(item.attempts || 1) === 1 ? '' : 's'}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button size="sm" variant="outline" icon={expanded ? CheckCircle2 : Clock3} onClick={() => setExpanded((current) => !current)}>{expanded ? 'Hide Attempt' : 'View Attempt'}</Button>
          <Button size="sm" variant="ghost" icon={PlayCircle} onClick={() => onPractice(item)}>Practice Again</Button>
        </div>
      </div>
      {expanded && (
        <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 md:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Your answer</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.userAnswer || 'No answer was entered.'}</p></div>
          <div className="rounded-xl bg-primary-50/60 p-3"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-700">Expected answer</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.expectedAnswer || 'Expected answer is not available yet.'}</p></div>
        </div>
      )}
    </div>
  );
}

export default function InterviewStudioPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const incomingPractice = location.state?.practiceQuestion || null;
  const requestedView = new URLSearchParams(location.search).get('tab');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [view, setView] = useState(['saved', 'history'].includes(requestedView) ? requestedView : 'all');
  const [activeCategory, setActiveCategory] = useState(incomingPractice ? resolveTab(incomingPractice.category) : 'hr');
  const [targetRole, setTargetRole] = useState(() => localStorage.getItem('skillbridge_target_role') || 'Frontend Developer');
  const [customRole, setCustomRole] = useState('');
  const [savedRecords, setSavedRecords] = useState([]);
  const [practiceHistory, setPracticeHistory] = useState([]);
  const [stats, setStats] = useState({ saved: 0, practiced: 0 });
  const [regenerating, setRegenerating] = useState(false);
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All levels');
  const [customQuestion, setCustomQuestion] = useState(incomingPractice ? { id: 'custom_practice', question: incomingPractice.question, difficulty: incomingPractice.difficulty || 'Medium', category: incomingPractice.category || 'HR', expectedAnswer: incomingPractice.expectedAnswer || '', saved: false, practiced: false } : null);
  const didInit = useRef(false);

  const totalQuestions = useMemo(() => (data ? Object.values(data).reduce((total, items) => total + (Array.isArray(items) ? items.length : 0), 0) : 0), [data]);

  const loadPersistence = async () => {
    const [saved, history, remoteStats] = await Promise.all([getSavedQuestions(), getPracticeHistory(), getInterviewStats()]);
    setSavedRecords(saved);
    setPracticeHistory(history);
    setStats({ saved: remoteStats.savedQuestions || 0, practiced: remoteStats.practicedQuestions || 0 });
    return saved;
  };

  const fetchQuestions = async (role, append = false) => {
    setError('');
    try {
      const normalised = normaliseQuestions(await generateQuestions({ targetRole: role }));
      const saved = await loadPersistence();
      const savedByQuestion = new Map(saved.map((record) => [record.question, record]));
      const next = Object.fromEntries(Object.entries(normalised).map(([key, items]) => [key, items.map((item) => {
        const record = savedByQuestion.get(item.question);
        return record ? { ...item, saved: true, savedRecordId: record._id } : item;
      })]));
      setData((current) => append && current
        ? Object.fromEntries(Object.entries(next).map(([key, items]) => [
          key,
          [...(current[key] || []), ...items.filter((item) => !(current[key] || []).some((existing) => existing.question === item.question))],
        ]))
        : next);
    } catch {
      setError('Interview questions are unavailable right now. Please try again.');
    }
  };

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    fetchQuestions(targetRole);
    if (incomingPractice) navigate(location.pathname, { replace: true, state: {} });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentQuestions = useMemo(() => {
    const base = data?.[activeCategory] || [];
    return customQuestion && resolveTab(customQuestion.category) === activeCategory
      ? [customQuestion, ...base.filter((item) => item.question !== customQuestion.question)]
      : base;
  }, [activeCategory, customQuestion, data]);

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3000);
  };

  const updateQuestion = (id, updates) => {
    setData((current) => Object.fromEntries(Object.entries(current || {}).map(([key, items]) => [key, items.map((item) => (item.id === id ? { ...item, ...updates } : item))])));
    setCustomQuestion((current) => (current?.id === id ? { ...current, ...updates } : current));
  };

  const handleSave = async (id) => {
    const item = currentQuestions.find((question) => question.id === id) || savedRecords.map(savedRecordToItem).find((question) => question.id === id);
    if (!item) return;
    const recordId = item.savedRecordId || item._id;
    try {
      if (item.saved && recordId) {
        await removeSavedQuestion(recordId);
        updateQuestion(id, { saved: false, savedRecordId: null });
        setSavedRecords((current) => current.filter((record) => record._id !== recordId));
        setStats((current) => ({ ...current, saved: Math.max(0, current.saved - 1) }));
        showNotice('Question removed from saved items.');
      } else {
        const res = await saveQuestion({ question: item.question, category: item.category, jobRole: targetRole, difficulty: item.difficulty, expectedAnswer: item.expectedAnswer });
        const record = res.data?.record ?? res.data;
        updateQuestion(id, { saved: true, savedRecordId: record?._id || record?.id || null });
        setSavedRecords((current) => [record, ...current]);
        setStats((current) => ({ ...current, saved: current.saved + 1 }));
        showNotice('Question saved successfully.');
      }
    } catch (saveError) {
      setError(saveError.response?.data?.message || 'Unable to update saved questions.');
    }
  };

  const handlePracticed = async (item, userAnswer, attemptId, analysis) => {
    try {
      await recordPractice({ questionId: item.id, attemptId, question: item.question, category: item.category, jobRole: targetRole, difficulty: item.difficulty, expectedAnswer: item.expectedAnswer, userAnswer, result: analysis?.result || (analysis?.overallScore ? `Score ${analysis.overallScore}` : ''), score: analysis?.overallScore || analysis?.score || null, improvement: analysis?.improvementChecklist || analysis?.improvement || null });
      updateQuestion(item.id, { practiced: true });
      await loadPersistence();
      showNotice('Practice attempt saved successfully.');
    } catch (practiceError) {
      setError(practiceError.response?.data?.message || 'Unable to record this practice attempt.');
    }
  };

  const practiceAgain = (item) => {
    setCustomQuestion({ ...item, id: item.questionId || item.id, saved: false, practiced: false });
    setActiveCategory(resolveTab(item.category));
    setView('all');
  };

  const handleRoleChange = async (role) => {
    setTargetRole(role);
    setCustomQuestion(null);
    setError('');
    if (role === 'Other') {
      setCustomRole('');
      return;
    }
    localStorage.setItem('skillbridge_target_role', role);
    setRegenerating(true);
    await fetchQuestions(role);
    setRegenerating(false);
  };

  const handleGenerateMore = async () => {
    const effectiveRole = targetRole === 'Other' ? customRole.trim() : targetRole;
    if (!effectiveRole) {
      setError('Enter the career role you want to prepare for.');
      return;
    }
    setTargetRole(effectiveRole);
    localStorage.setItem('skillbridge_target_role', effectiveRole);
    setRegenerating(true);
    await fetchQuestions(effectiveRole, true);
    setRegenerating(false);
  };

  if (!data && !error) return <PageLoader />;

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-3xl bg-gradient-to-r from-primary-700 via-primary-600 to-secondary-600 p-6 text-white shadow-lg md:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl"><p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-100">Interview workspace</p><h1 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">Interview Studio</h1><p className="mt-2 text-sm text-primary-100 md:text-base">Practice role-specific questions, save strong prompts, and track your progress.</p></div>
          <div className="w-full space-y-3 xl:max-w-md">
            <RoleCombobox id="interview-target-role" value={targetRole} onChange={handleRoleChange} disabled={regenerating} />
            {targetRole === 'Other' && <input type="text" maxLength={100} value={customRole} onChange={(event) => { setCustomRole(event.target.value); setError(''); }} placeholder="Enter your desired career role" disabled={regenerating} className="w-full rounded-xl border border-white/30 bg-white px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-white/70" />}
            <Button icon={Sparkles} onClick={handleGenerateMore} disabled={regenerating || (targetRole === 'Other' && !customRole.trim())} className="w-full border border-white/20">{regenerating ? 'Generating…' : data ? 'Generate More Questions' : 'Generate Questions'}</Button>
          </div>
        </div>
      </section>

      {error && <Card className="border-rose-200 bg-rose-50 p-4"><p className="text-sm font-medium text-rose-700">{error}</p></Card>}
      {notice && <div className="fixed right-4 top-4 z-50 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl">{notice}</div>}

      {data && <>
        <div className="grid gap-4 md:grid-cols-3"><StatCard icon={BarChart3} label="Total Questions" value={totalQuestions} accent="bg-primary-600" /><StatCard icon={Bookmark} label="Saved Questions" value={stats.saved} accent="bg-secondary-600" /><StatCard icon={CheckCircle2} label="Practiced Questions" value={stats.practiced} accent="bg-emerald-500" /></div>
        <Card className="overflow-hidden p-0">
          <div className="flex overflow-x-auto border-b border-slate-200 px-4 pt-4 md:px-6">{viewTabs.map(({ key, label: tabLabel, icon: Icon }) => <button key={key} onClick={() => setView(key)} className={`flex shrink-0 items-center gap-2 border-b-2 px-4 pb-3 text-sm font-semibold transition-colors ${view === key ? 'border-primary-600 text-primary-700' : 'border-transparent text-slate-500 hover:text-slate-900'}`}><Icon size={16} />{tabLabel}{key === 'saved' && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{stats.saved}</span>}</button>)}</div>
          {view === 'all' && <div className="p-4 md:p-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex gap-2 overflow-x-auto pb-1">{categoryTabs.map((tab) => <button key={tab.key} onClick={() => setActiveCategory(tab.key)} className={`shrink-0 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${activeCategory === tab.key ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{tab.label}</button>)}</div>
              <div className="grid gap-2 sm:grid-cols-2 lg:w-[390px]">
                <label className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-blue-400"><Search size={15} className="text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search interview questions" placeholder="Search questions" className="w-full bg-transparent text-sm outline-none" /></label>
                <select value={difficultyFilter} onChange={(event) => setDifficultyFilter(event.target.value)} aria-label="Filter by difficulty" className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-blue-400"><option>All levels</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">{currentQuestions.length} questions in {categoryTabs.find((tab) => tab.key === activeCategory)?.label}</p>
            <div className="mt-3 grid gap-4 xl:grid-cols-2">
              {!currentQuestions.filter((item) => (!search.trim() || item.question.toLowerCase().includes(search.trim().toLowerCase())) && (difficultyFilter === 'All levels' || item.difficulty === difficultyFilter)).length && <p className="rounded-xl bg-slate-50 p-6 text-sm text-slate-500">No questions match your filters.</p>}
              {currentQuestions.filter((item) => (!search.trim() || item.question.toLowerCase().includes(search.trim().toLowerCase())) && (difficultyFilter === 'All levels' || item.difficulty === difficultyFilter)).map((item, index) => <InterviewQuestionCard key={item.id} item={item} questionNumber={index + 1} onSave={handleSave} onCopy={async (text) => { try { await navigator.clipboard.writeText(text); showNotice('Question copied to clipboard.'); } catch { setError('Clipboard access is unavailable in this browser.'); } }} onPracticed={handlePracticed} />)}
            </div>
          </div>}
          {view === 'saved' && <div className="p-4 md:p-6">{savedRecords.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center"><Bookmark className="mx-auto text-slate-400" size={28} /><h2 className="mt-3 font-semibold text-slate-900">No saved questions yet.</h2><p className="mt-1 text-sm text-slate-500">Save questions from the All Questions section to practice them later.</p><Button size="sm" className="mt-4" onClick={() => setView('all')}>Browse Questions</Button></div> : <div className="grid gap-5 xl:grid-cols-2">{savedRecords.map((record) => <InterviewQuestionCard key={record._id} item={savedRecordToItem(record)} onSave={handleSave} onCopy={(text) => navigator.clipboard.writeText(text)} onPracticed={handlePracticed} />)}</div>}</div>}
          {view === 'history' && <div className="space-y-3 p-4 md:p-6">{practiceHistory.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center"><History className="mx-auto text-slate-400" size={28} /><h2 className="mt-3 font-semibold text-slate-900">No practice history yet.</h2><p className="mt-1 text-sm text-slate-500">Start practicing to track your progress.</p><Button size="sm" className="mt-4" onClick={() => setView('all')}>Start Practicing</Button></div> : practiceHistory.map((item) => <HistoryItem key={item._id} item={item} onPractice={practiceAgain} />)}</div>}
        </Card>
      </>}
    </div>
  );
}