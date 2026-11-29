import { getCareerRoadmap, summarizeCareerRoadmap } from '../../../shared/careerRoadmaps.mjs';
import * as api from './aiService';

const isUnavailable = (error) => !error.response || error.response.status === 404 || error.response.status >= 500;

const userKey = () => {
  try {
    const user = JSON.parse(localStorage.getItem('skillbridge_user') || '{}');
    return user._id || user.id || user.email || 'anonymous';
  } catch {
    return 'anonymous';
  }
};

const key = () => `skillbridge_mock_roadmaps_${encodeURIComponent(userKey())}`;
const readState = () => {
  try {
    return JSON.parse(localStorage.getItem(key()) || '{"activeRole":"","roleProgress":{}}');
  } catch {
    return { activeRole: '', roleProgress: {} };
  }
};
const writeState = (state) => {
  localStorage.setItem(key(), JSON.stringify(state));
  return state;
};
const summarize = (role, state) => summarizeCareerRoadmap(getCareerRoadmap(role), state.roleProgress[role] || {});
const response = (roadmap, activeRole) => ({ data: { roadmap, activeRole } });

export async function getRoadmapProgress(targetRole) {
  try {
    return await api.getRoadmapProgress(targetRole);
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    const state = readState();
    const role = targetRole || state.activeRole;
    return response(role ? summarize(role, state) : null, role || '');
  }
}

export async function selectRoadmapRole(targetRole) {
  try {
    return await api.selectRoadmapRole(targetRole);
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    const state = readState();
    state.activeRole = targetRole;
    writeState(state);
    return response(summarize(targetRole, state), targetRole);
  }
}

export async function startRoadmapCourse({ targetRole, courseId }) {
  try {
    return await api.startRoadmapCourse({ targetRole, courseId });
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    const state = readState();
    const roadmap = getCareerRoadmap(targetRole);
    const course = roadmap.phases.flatMap((phase) => phase.courses).find((item) => item.id === courseId);
    if (!course) throw error;
    const saved = state.roleProgress[targetRole] || {};
    state.roleProgress[targetRole] = {
      ...saved,
      [courseId]: { ...(saved[courseId] || {}), completedLessonIds: saved[courseId]?.completedLessonIds || [], startedAt: saved[courseId]?.startedAt || new Date().toISOString() },
    };
    writeState(state);
    return response(summarize(targetRole, state), targetRole);
  }
}

export async function updateRoadmapLesson({ targetRole, courseId, lessonId, completed }) {
  try {
    return await api.updateRoadmapLesson({ targetRole, courseId, lessonId, completed });
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    const state = readState();
    const roadmap = getCareerRoadmap(targetRole);
    const course = roadmap.phases.flatMap((phase) => phase.courses).find((item) => item.id === courseId);
    if (!course?.lessons.some((item) => item.id === lessonId)) throw error;
    const saved = state.roleProgress[targetRole] || {};
    const current = saved[courseId] || { completedLessonIds: [] };
    const completedIds = new Set(current.completedLessonIds || []);
    if (completed) completedIds.add(lessonId);
    else completedIds.delete(lessonId);
    const completedLessonIds = course.lessons.filter((item) => completedIds.has(item.id)).map((item) => item.id);
    state.roleProgress[targetRole] = {
      ...saved,
      [courseId]: {
        ...current,
        completedLessonIds,
        startedAt: current.startedAt || new Date().toISOString(),
        completedAt: completedLessonIds.length === course.lessons.length ? current.completedAt || new Date().toISOString() : null,
      },
    };
    writeState(state);
    return response(summarize(targetRole, state), targetRole);
  }
}
