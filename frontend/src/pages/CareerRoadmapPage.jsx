import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  ExternalLink,
  Flag,
  GraduationCap,
  Target,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Card from '../components/ui/Card';
import { PageLoader } from '../components/ui/Loader';
import ProgressBar from '../components/ui/Progress';
import RoleCombobox from '../components/shared/RoleCombobox';
import {
  getRoadmapProgress,
  selectRoadmapRole,
  startRoadmapCourse,
  updateRoadmapLesson,
} from '../services/roadmapService';
import { careerRoleNames } from '../../../shared/careerRoles.mjs';

const statusStyles = {
  'Not Started': 'bg-slate-100 text-slate-600',
  'In Progress': 'bg-primary-50 text-primary-700',
  Completed: 'bg-emerald-50 text-emerald-700',
};

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status] || statusStyles['Not Started']}`}>
      {status === 'Completed' && <Check size={13} />}
      {status}
    </span>
  );
}

function ProgressSummary({ roadmap }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">Career Roadmap Progress</p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">{roadmap.progress}% complete</h2>
        </div>
        <StatusBadge status={roadmap.status} />
      </div>
      <ProgressBar className="mt-5" value={roadmap.progress} color="gradient" size="lg" />
      <p className="mt-3 text-sm text-slate-600">
        {roadmap.completedLessons} of {roadmap.totalLessons} learning steps completed
      </p>
    </Card>
  );
}

function CourseCard({ course, onStart, onToggleLesson, savingLessonIds }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-base font-bold text-slate-900">{course.title}</h4>
            <StatusBadge status={course.status} />
          </div>
          <p className="mt-1 text-xs font-medium text-slate-500">{course.provider} · {course.category}</p>
          <p className="mt-3 text-sm leading-6 text-slate-600">{course.description}</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1"><GraduationCap size={14} />{course.level}</span>
            <span className="inline-flex items-center gap-1"><Clock3 size={14} />{course.duration}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {course.skills.map((skill) => (
              <span key={skill} className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700">{skill}</span>
            ))}
          </div>
        </div>
        <div className="w-full shrink-0 sm:w-48">
          <p className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Course progress</span><span>{course.progress}%</span>
          </p>
          <ProgressBar value={course.progress} color={course.status === 'Completed' ? 'success' : 'gradient'} size="md" />
          <p className="mt-2 text-xs text-slate-500">{course.completedLessons} / {course.totalLessons} learning steps</p>
          <div className="mt-4 flex flex-col gap-2">
            {course.status === 'Completed' ? (
              <button type="button" disabled className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-700">
                <CheckCircle2 size={16} /> Completed
              </button>
            ) : (
              <a
                href={course.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onStart(course.id)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:shadow-md"
              >
                {course.status === 'In Progress' ? 'Continue Course' : 'Start Course'} <ArrowRight size={15} />
              </a>
            )}
            <a href={course.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary-200 hover:bg-primary-50">
              View Course <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>
      <div className="mt-5 border-t border-slate-100 pt-4">
        <button type="button" onClick={() => setExpanded((value) => !value)} className="flex w-full items-center justify-between gap-3 text-left">
          <span className="flex items-center gap-2 text-sm font-bold text-slate-900"><BookOpen size={16} className="text-primary-600" />Course learning steps</span>
          <ChevronDown size={17} className={`text-slate-400 transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </button>
        {expanded && (
          <div className="mt-3 space-y-2">
            <p className="mb-3 text-xs leading-5 text-slate-500">
              Track these steps manually. SkillBridge does not receive completion data from external learning sites.
            </p>
            {course.lessons.map((lesson) => (
              <label key={lesson.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${lesson.completed ? 'border-emerald-100 bg-emerald-50/60' : 'border-slate-100 hover:bg-slate-50'}`}>
                <input
                  type="checkbox"
                  checked={lesson.completed}
                  disabled={savingLessonIds.has(lesson.id)}
                  onChange={(event) => onToggleLesson(course.id, lesson.id, event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                <span className={`text-sm leading-5 ${lesson.completed ? 'text-emerald-800' : 'text-slate-700'}`}>{lesson.title}</span>
                {savingLessonIds.has(lesson.id) && <span className="ml-auto text-xs text-slate-400">Saving…</span>}
              </label>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export default function CareerRoadmapPage() {
  const [selectedRole, setSelectedRole] = useState('');
  const [customRole, setCustomRole] = useState('');
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savingLessonIds, setSavingLessonIds] = useState(() => new Set());

  const targetRole = selectedRole === 'Other' ? customRole.trim() : selectedRole;
  const continueCourse = useMemo(() => {
    const courses = roadmap?.phases.flatMap((phase) => phase.courses) || [];
    return courses
      .filter((course) => course.status === 'In Progress')
      .sort((left, right) => new Date(right.startedAt) - new Date(left.startedAt))[0]
      || courses.find((course) => course.status !== 'Completed');
  }, [roadmap]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await getRoadmapProgress();
        const activeRole = response.data?.activeRole || localStorage.getItem('skillbridge_target_role') || '';
        let loadedRoadmap = response.data?.roadmap || null;
        if (activeRole && !response.data?.activeRole) {
          const roleResponse = await selectRoadmapRole(activeRole);
          loadedRoadmap = roleResponse.data?.roadmap || null;
        } else if (activeRole && loadedRoadmap?.selectedRole !== activeRole) {
          const roleResponse = await getRoadmapProgress(activeRole);
          loadedRoadmap = roleResponse.data?.roadmap || null;
        }
        if (!active) return;
        if (activeRole) {
          setSelectedRole(careerRoleNames.includes(activeRole) ? activeRole : 'Other');
          if (!careerRoleNames.includes(activeRole)) setCustomRole(activeRole);
        }
        setRoadmap(loadedRoadmap);
      } catch {
        if (active) setError('Unable to load your career roadmap right now. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const chooseRole = async () => {
    if (!targetRole) {
      setError('Choose a career goal or enter a custom role to continue.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const response = await selectRoadmapRole(targetRole);
      localStorage.setItem('skillbridge_target_role', targetRole);
      setRoadmap(response.data.roadmap);
    } catch {
      setError('Your career roadmap could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleRoleSelection = async (role) => {
    setSelectedRole(role);
    setRoadmap(null);
    setError('');
    if (role === 'Other') {
      setRoadmap(null);
      return;
    }

    setSaving(true);
    try {
      const response = await selectRoadmapRole(role);
      localStorage.setItem('skillbridge_target_role', response.data.roadmap.selectedRole);
      setRoadmap(response.data.roadmap);
    } catch {
      setError('The selected career roadmap could not be loaded. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleStartCourse = async (courseId) => {
    const activeRole = roadmap?.selectedRole || targetRole;
    if (!activeRole) return;
    try {
      const response = await startRoadmapCourse({ targetRole: activeRole, courseId });
      setRoadmap(response.data.roadmap);
      setError('');
    } catch {
      setError('Course progress could not be saved. Please try again.');
    }
  };

  const handleToggleLesson = async (courseId, lessonId, completed) => {
    const activeRole = roadmap?.selectedRole || targetRole;
    if (!activeRole) return;
    setSavingLessonIds((previous) => new Set(previous).add(lessonId));
    setError('');
    try {
      const response = await updateRoadmapLesson({ targetRole: activeRole, courseId, lessonId, completed });
      setRoadmap(response.data.roadmap);
    } catch {
      setError('Learning-step progress could not be saved. Please try again.');
    } finally {
      setSavingLessonIds((previous) => {
        const next = new Set(previous);
        next.delete(lessonId);
        return next;
      });
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6 pb-10">
      <section className="rounded-3xl bg-gradient-to-r from-primary-700 via-primary-600 to-secondary-600 p-6 text-white shadow-lg md:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-primary-100">Personalized learning</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Career Roadmap</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-primary-100 md:text-lg">
              Follow career-specific learning phases, open real external resources, and record your progress as you learn.
            </p>
          </div>
          <div className="w-full space-y-3 xl:max-w-md">
            <label htmlFor="roadmap-target-role" className="block text-sm font-semibold text-white">Choose your career goal</label>
            <RoleCombobox
              id="roadmap-target-role"
              value={selectedRole}
              onChange={handleRoleSelection}
              disabled={saving}
            />
            {selectedRole === 'Other' && (
              <input
                type="text"
                maxLength={100}
                value={customRole}
                onChange={(event) => { setCustomRole(event.target.value); setError(''); }}
                placeholder="Enter your desired career role"
                disabled={saving}
                className="w-full rounded-xl border border-white/30 bg-white px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-white/70"
              />
            )}
            <button
              type="button"
              onClick={chooseRole}
              disabled={saving || (selectedRole === 'Other' && !customRole.trim())}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-primary-700 shadow-sm transition hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving…' : roadmap ? 'Update Career Goal' : 'Build My Roadmap'} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {error && <Card role="alert" className="border-rose-200 bg-rose-50 p-4"><p className="text-sm font-medium text-rose-700">{error}</p></Card>}

      {!roadmap ? (
        <Card className="p-8 text-center sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600"><Target size={26} /></div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">Choose a career goal to build your personalized roadmap.</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">Your learning path will include relevant learning resources, manual lesson tracking, and progress saved to your account.</p>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
            <Card className="border-primary-100 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-white p-3 text-primary-600 shadow-sm"><Flag size={22} /></div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">Your career goal</p>
                    <StatusBadge status={roadmap.status} />
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">{roadmap.selectedRole}</h2>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{roadmap.goal}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {roadmap.skills.map((skill) => <span key={skill} className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600">{skill}</span>)}
                  </div>
                </div>
              </div>
            </Card>
            <ProgressSummary roadmap={roadmap} />
          </div>

          {continueCourse && (
            <Card className="flex flex-col gap-4 border-primary-100 bg-gradient-to-r from-slate-900 to-indigo-950 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-white p-3 text-primary-600 shadow-sm"><BookOpen size={20} /></div>
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-700">{continueCourse.status === 'In Progress' ? 'Continue Learning' : 'Start Learning'}</p>
                  <h2 className="mt-1 font-bold text-slate-900">{continueCourse.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{continueCourse.progress}% complete · {continueCourse.completedLessons} / {continueCourse.totalLessons} learning steps</p>
                </div>
              </div>
              <a
                href={continueCourse.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleStartCourse(continueCourse.id)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 px-4 py-3 text-sm font-semibold text-white transition hover:shadow-md"
              >
                {continueCourse.status === 'In Progress' ? 'Continue Course' : 'Start Course'} <ArrowRight size={16} />
              </a>
            </Card>
          )}

          <section>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary-600">Learning path</p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">Learn in focused phases</h2>
              </div>
              <p className="text-sm text-slate-500">Progress is saved to your account</p>
            </div>
            <div className="grid gap-5 xl:grid-cols-2">
              {roadmap.phases.map((phase, index) => (
                <Card key={phase.id} className="overflow-hidden p-0">
                  <div className="border-b border-slate-100 p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${phase.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-primary-50 text-primary-700'}`}>
                          {phase.status === 'Completed' ? <Check size={17} /> : index + 1}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-bold text-slate-900">{phase.title}</h3>
                            <StatusBadge status={phase.status} />
                          </div>
                          <p className="mt-1 text-sm leading-5 text-slate-600">{phase.description}</p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3 text-xs font-semibold text-slate-500">
                      <span>{phase.completedLessons} / {phase.totalLessons} steps</span><span>{phase.progress}%</span>
                    </div>
                    <ProgressBar className="mt-2" value={phase.progress} color={phase.status === 'Completed' ? 'success' : 'gradient'} size="sm" />
                  </div>
                  <div className="space-y-3 bg-slate-50/60 p-4">
                    {phase.courses.map((course) => (
                      <CourseCard
                        key={course.id}
                        course={course}
                        onStart={handleStartCourse}
                        onToggleLesson={handleToggleLesson}
                        savingLessonIds={savingLessonIds}
                      />
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {roadmap.status === 'Completed' && (
            <Card className="flex flex-col items-start justify-between gap-4 border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3 text-emerald-800">
                <CheckCircle2 size={23} />
                <div><h2 className="font-bold">Roadmap completed</h2><p className="mt-1 text-sm">All learning steps for {roadmap.selectedRole} are marked complete.</p></div>
              </div>
            </Card>
          )}

          <Card className="flex items-start gap-3 p-4 text-sm leading-6 text-slate-600">
            <BriefcaseBusiness size={18} className="mt-0.5 shrink-0 text-secondary-600" />
            <p>Learning resources open on external websites. Use the checkboxes to track your own progress; SkillBridge does not verify course completion with those providers.</p>
          </Card>
        </>
      )}
    </div>
  );
}
