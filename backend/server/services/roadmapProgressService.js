import Roadmap from '../models/Roadmap.js';
import { getCareerRoadmap, summarizeCareerRoadmap } from '../../../shared/careerRoadmaps.mjs';

const readRoleProgress = (data, role) => {
  const roleProgress = data?.roleProgress;
  const roleKey = Buffer.from(role, 'utf8').toString('base64url');
  if (!roleProgress || !Object.hasOwn(roleProgress, roleKey)) return {};
  return roleProgress[roleKey] || {};
};

const findCourse = (roadmap, courseId) => roadmap.phases
  .flatMap((phase) => phase.courses)
  .find((course) => course.id === courseId);

const getCompletedLessonIds = (progress) => (
  Array.isArray(progress?.completedLessonIds) ? progress.completedLessonIds : []
);

async function saveRoleProgress(userId, role, courses) {
  let record = await Roadmap.findOne({ userId });
  if (!record) {
    record = new Roadmap({ userId, data: {} });
  }

  const data = record.data && typeof record.data === 'object' ? { ...record.data } : {};
  const roleProgress = data.roleProgress && typeof data.roleProgress === 'object'
    ? { ...data.roleProgress }
    : {};
  const roleKey = Buffer.from(role, 'utf8').toString('base64url');
  data.activeRole = role;
  data.roleProgress = { ...roleProgress, [roleKey]: courses };
  record.data = data;
  await record.save();
  return data;
}

export async function getPersistedCareerRoadmap(userId, role) {
  if (!role) return { activeRole: '', roadmap: null };

  const configuration = getCareerRoadmap(role);
  const record = await Roadmap.findOne({ userId });
  const savedCourses = readRoleProgress(record?.data, configuration.selectedRole);
  return {
    activeRole: record?.data?.activeRole || configuration.selectedRole,
    roadmap: summarizeCareerRoadmap(configuration, savedCourses),
  };
}

export async function getActiveCareerRole(userId) {
  const record = await Roadmap.findOne({ userId }).select('data');
  return record?.data?.activeRole || record?.data?.selectedRole || '';
}

export async function selectCareerRoadmap(userId, role) {
  const configuration = getCareerRoadmap(role);
  const record = await Roadmap.findOne({ userId }).select('data');
  const savedCourses = readRoleProgress(record?.data, configuration.selectedRole);
  await saveRoleProgress(userId, configuration.selectedRole, savedCourses);
  return summarizeCareerRoadmap(configuration, savedCourses);
}

export async function startCareerCourse(userId, role, courseId) {
  const configuration = getCareerRoadmap(role);
  const course = findCourse(configuration, courseId);
  if (!course) return null;

  const record = await Roadmap.findOne({ userId }).select('data');
  const existing = readRoleProgress(record?.data, configuration.selectedRole);
  const courseProgress = existing[course.id] || { completedLessonIds: [] };
  const nextCourses = {
    ...existing,
    [course.id]: {
      ...courseProgress,
      completedLessonIds: getCompletedLessonIds(courseProgress),
      startedAt: courseProgress.startedAt || new Date().toISOString(),
    },
  };
  await saveRoleProgress(userId, configuration.selectedRole, nextCourses);

  return summarizeCareerRoadmap(configuration, nextCourses);
}

export async function updateCareerLesson(userId, role, courseId, lessonId, completed) {
  const configuration = getCareerRoadmap(role);
  const course = findCourse(configuration, courseId);
  const lesson = course?.lessons.find((item) => item.id === lessonId);
  if (!course || !lesson) return null;

  const record = await Roadmap.findOne({ userId }).select('data');
  const existing = readRoleProgress(record?.data, configuration.selectedRole);
  const courseProgress = existing[course.id] || { completedLessonIds: [] };
  const completedLessonIds = new Set(getCompletedLessonIds(courseProgress));
  if (completed) completedLessonIds.add(lesson.id);
  else completedLessonIds.delete(lesson.id);

  const normalizedCompletedLessonIds = course.lessons
    .filter((item) => completedLessonIds.has(item.id))
    .map((item) => item.id);
  const isCompleted = normalizedCompletedLessonIds.length === course.lessons.length;
  const nextCourses = {
    ...existing,
    [course.id]: {
      ...courseProgress,
      completedLessonIds: normalizedCompletedLessonIds,
      startedAt: courseProgress.startedAt || new Date().toISOString(),
      completedAt: isCompleted ? courseProgress.completedAt || new Date().toISOString() : null,
    },
  };

  await saveRoleProgress(userId, configuration.selectedRole, nextCourses);
  return summarizeCareerRoadmap(configuration, nextCourses);
}
