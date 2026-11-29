import apiClient from './apiClient';
import { getInterviewDashboard } from './aiService';

const mockDashboard = {
  stats: {
    totalResumes: 12,
    averageAtsScore: 84,
    careerMatch: 92,
    bestRole: 'Product Designer',
    interviewReadiness: 76,
    questionsPracticed: 48,
  },
  analytics: {
    Weekly: [
      { label: 'Mon', ats: 72, resumes: 1, practice: 42 },
      { label: 'Tue', ats: 76, resumes: 1, practice: 48 },
      { label: 'Wed', ats: 74, resumes: 2, practice: 46 },
      { label: 'Thu', ats: 82, resumes: 2, practice: 55 },
      { label: 'Fri', ats: 79, resumes: 3, practice: 62 },
      { label: 'Sat', ats: 87, resumes: 3, practice: 70 },
      { label: 'Sun', ats: 84, resumes: 4, practice: 76 },
    ],
    Monthly: [
      { label: 'Jan', ats: 58, resumes: 1, practice: 26 },
      { label: 'Feb', ats: 63, resumes: 2, practice: 34 },
      { label: 'Mar', ats: 69, resumes: 3, practice: 40 },
      { label: 'Apr', ats: 66, resumes: 4, practice: 46 },
      { label: 'May', ats: 77, resumes: 6, practice: 58 },
      { label: 'Jun', ats: 84, resumes: 8, practice: 76 },
    ],
    Yearly: [
      { label: '2021', ats: 48, resumes: 1, practice: 18 },
      { label: '2022', ats: 57, resumes: 2, practice: 27 },
      { label: '2023', ats: 65, resumes: 5, practice: 39 },
      { label: '2024', ats: 74, resumes: 8, practice: 54 },
      { label: '2025', ats: 84, resumes: 12, practice: 76 },
    ],
  },
  skills: [
    { name: 'Technical skills', value: 38, color: '#6366f1' },
    { name: 'Programming', value: 27, color: '#10b981' },
    { name: 'Soft skills', value: 20, color: '#7c3aed' },
    { name: 'Tools & technologies', value: 15, color: '#f59e0b' },
  ],
  analyses: [
    { id: 'mock-1', name: 'Product_Designer_Resume.pdf', role: 'Product Designer', score: 92, date: '2025-06-18', status: 'Analyzed' },
    { id: 'mock-2', name: 'Senior_UX_Resume.pdf', role: 'UX Designer', score: 86, date: '2025-06-12', status: 'Analyzed' },
    { id: 'mock-3', name: 'Portfolio_Resume.pdf', role: 'Product Designer', score: 79, date: '2025-06-04', status: 'Analyzed' },
  ],
  activities: [
    { id: 'a1', type: 'upload', title: 'Resume uploaded', description: 'Product_Designer_Resume.pdf', time: '2 hours ago' },
    { id: 'a2', type: 'analysis', title: 'Resume analyzed', description: 'Your ATS score is 92%', time: 'Today, 9:42 AM' },
    { id: 'a3', type: 'career', title: 'New career recommendation', description: 'Product Designer · 92% match', time: 'Yesterday' },
    { id: 'a4', type: 'interview', title: 'Interview questions generated', description: '12 questions for your next interview', time: 'Yesterday' },
    { id: 'a5', type: 'roadmap', title: 'Learning roadmap updated', description: '2 new steps added to your plan', time: 'Jun 14' },
  ],
  careers: [
    { id: 'c1', title: 'Product Designer', match: 92, matchedSkills: ['Figma', 'Prototyping', 'User research'], missingSkills: ['Design systems'] },
    { id: 'c2', title: 'UX Researcher', match: 87, matchedSkills: ['User research', 'Usability testing'], missingSkills: ['Analytics'] },
    { id: 'c3', title: 'Product Manager', match: 81, matchedSkills: ['Communication', 'Agile', 'Roadmapping'], missingSkills: ['SQL'] },
  ],
};

const toDateLabel = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
};

const formatAge = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? 'Yesterday' : `${days}d ago`;
};

const mapResume = (resume) => ({
  id: resume._id || resume.id,
  name: resume.originalFileName || resume.fileName || 'Resume',
  role: resume.atsResult?.role || resume.targetRole || 'General profile',
  score: Number(resume.atsResult?.atsScore || 0),
  date: toDateLabel(resume.uploadDate || resume.createdAt),
  status: resume.atsResult ? 'Analyzed' : 'Uploaded',
});

const mapCareer = (job, index) => ({
  id: job._id || job.id || `career-${index}`,
  title: job.title || job.role || 'Recommended role',
  match: Number(job.matchPercentage ?? job.match ?? 0),
  matchedSkills: job.matchedSkills || job.matchingSkills || [],
  missingSkills: job.missingSkills || [],
});

const getSkillDistribution = (skills = []) => {
  if (!skills.length) return [];
  const buckets = [
    { name: 'Technical skills', color: '#6366f1', count: 0 },
    { name: 'Programming', color: '#10b981', count: 0 },
    { name: 'Soft skills', color: '#7c3aed', count: 0 },
    { name: 'Tools & technologies', color: '#f59e0b', count: 0 },
  ];
  const languages = /\b(javascript|typescript|python|java|c\+\+|c#|ruby|go|php|sql|html|css)\b/i;
  const tools = /\b(aws|azure|docker|figma|git|jira|kubernetes|excel|tableau|mongodb|react|node\.?js)\b/i;
  const soft = /\b(communication|leadership|collaboration|teamwork|problem.solving|adaptability|management)\b/i;
  skills.forEach(({ skill }) => {
    const category = languages.test(skill) ? 1 : tools.test(skill) ? 3 : soft.test(skill) ? 2 : 0;
    buckets[category].count += 1;
  });
  return buckets
    .filter((item) => item.count)
    .map(({ name, color, count }) => ({ name, value: Math.round((count / skills.length) * 100), color }));
};

const averageScore = (items) => {
  const scores = items.map((item) => Number(item.atsResult?.atsScore || 0)).filter(Boolean);
  return scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0;
};

const getActualAnalytics = (activityData = [], resumes = [], practiced = []) => {
  const now = new Date();
  const orderedResumes = [...resumes].sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
  const orderedPractice = [...practiced].sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
  const buildPoint = (label, start, end, resumeCount) => {
    const inRange = (item) => {
      const date = new Date(item.createdAt || item.uploadDate || 0);
      return date >= start && date < end;
    };
    const resumeItems = orderedResumes.filter(inRange);
    return {
      label,
      ats: averageScore(resumeItems),
      resumes: resumeCount ?? resumeItems.length,
      practice: orderedPractice.filter(inRange).length,
    };
  };
  const weekly = Array.from({ length: 7 }, (_, index) => {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - index));
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return buildPoint(start.toLocaleDateString('en-US', { weekday: 'short' }), start, end);
  });
  const monthly = activityData.length
    ? activityData.map((item, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (activityData.length - 1 - index), 1);
      const end = new Date(date.getFullYear(), date.getMonth() + 1, 1);
      return buildPoint(item.month, date, end, Number(item.applications || item.resumes || 0));
    })
    : Array.from({ length: 6 }, (_, index) => {
      const start = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      return buildPoint(start.toLocaleDateString('en-US', { month: 'short' }), start, end);
    });
  const yearly = Array.from({ length: 5 }, (_, index) => {
    const year = now.getFullYear() - (4 - index);
    return buildPoint(String(year), new Date(year, 0, 1), new Date(year + 1, 0, 1));
  });
  return { Weekly: weekly, Monthly: monthly, Yearly: yearly };
};

const mapActivity = (item, index) => ({
  id: item.id || item._id || `activity-${index}`,
  type: item.type || 'activity',
  title: item.action || item.title || item.message || 'Career activity',
  description: item.description || '',
  time: formatAge(item.time || item.createdAt),
});

const mapDashboard = (payload, resumeResponse, interviewResponse) => {
  const dashboard = payload?.dashboard || {};
  const interview = interviewResponse?.data?.data || interviewResponse?.data || {};
  const resumes = Array.isArray(resumeResponse?.resumes) ? resumeResponse.resumes : [];
  const mappedAnalyses = resumes.map(mapResume);
  const analyses = mappedAnalyses.length
    ? mappedAnalyses
    : dashboard.recentAnalysis ? [mapResume(dashboard.recentAnalysis)] : [];
  const scores = resumes.map((resume) => Number(resume.atsResult?.atsScore || 0)).filter(Boolean);
  const currentScore = Number(dashboard.atsScore || 0);
  const averageAtsScore = scores.length
    ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
    : currentScore;
  const missingSkills = dashboard.recentAnalysis?.atsResult?.missingSkills || [];
  const jobs = (dashboard.recommendedJobs || []).map((job, index) => ({
    ...mapCareer(job, index),
    missingSkills: job.missingSkills || missingSkills.slice(0, 3),
  }));
  const skills = dashboard.skillProgress || [];
  const mappedActivities = (dashboard.recentActivity || []).map(mapActivity);

  return {
    stats: {
      totalResumes: Number(dashboard.resumeHistory ?? resumes.length),
      averageAtsScore,
      careerMatch: Number(dashboard.careerMatch || 0),
      bestRole: jobs[0]?.title || '',
      interviewReadiness: Number(dashboard.interviewReadiness || 0),
      questionsPracticed: Number(interview.totalPracticed ?? dashboard.questionsPracticed ?? 0),
    },
    analytics: getActualAnalytics(dashboard.activityData, resumes, interview.recent || []),
    skills: getSkillDistribution(skills),
    analyses,
    activities: mappedActivities.length ? mappedActivities : [],
    careers: jobs,
  };
};

export async function getDashboardOverview() {
  try {
    const [dashboardResponse, resumeResponse, interviewResponse] = await Promise.all([
      apiClient.get('/dashboard'),
      apiClient.get('/resume').catch(() => null),
      getInterviewDashboard().catch(() => null),
    ]);
    return mapDashboard(dashboardResponse.data, resumeResponse?.data, interviewResponse);
  } catch {
    return mockDashboard;
  }
}

export const dashboardMockData = mockDashboard;
