import { createInterviewFallback } from '../data/interviewMockData';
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

const storageKey = (name) => `skillbridge_${name}_${encodeURIComponent(userKey())}`;
const readList = (name) => {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey(name)) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};
const saveList = (name, value) => {
  localStorage.setItem(storageKey(name), JSON.stringify(value));
  return value;
};

const localStats = () => ({
  savedQuestions: readList('mock_saved_interview_questions').length,
  practicedQuestions: new Set(readList('mock_interview_history').map((item) => item.questionId || item.question)).size,
});

export async function generateQuestions({ targetRole }) {
  try {
    const response = await api.generateInterviewQuestions({ targetRole });
    return response.data?.data ?? response.data;
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    return createInterviewFallback(targetRole);
  }
}

export async function getSavedQuestions() {
  try {
    const response = await api.getSavedQuestions();
    return response.data?.records || response.data || [];
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    return readList('mock_saved_interview_questions');
  }
}

export async function getPracticeHistory() {
  try {
    const response = await api.getPracticeHistory();
    return response.data?.records || response.data || [];
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    return readList('mock_interview_history');
  }
}

export async function getInterviewStats() {
  try {
    const response = await api.getInterviewStats();
    return response.data?.data || response.data || {};
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    return localStats();
  }
}

export async function saveQuestion(questionData) {
  try {
    return await api.saveQuestion(questionData);
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    const current = readList('mock_saved_interview_questions');
    const existing = current.find((item) => item.question === questionData.question);
    if (existing) return { data: { record: existing } };
    const record = { ...questionData, _id: `mock-${Date.now()}`, createdAt: new Date().toISOString(), __mock: true };
    saveList('mock_saved_interview_questions', [record, ...current]);
    return { data: { record } };
  }
}

export async function removeSavedQuestion(id) {
  const saved = readList('mock_saved_interview_questions');
  if (saved.some((item) => item._id === id && item.__mock)) {
    saveList('mock_saved_interview_questions', saved.filter((item) => item._id !== id));
    return { data: { success: true } };
  }
  try {
    return await api.removeSavedQuestion(id);
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    saveList('mock_saved_interview_questions', saved.filter((item) => item._id !== id));
    return { data: { success: true } };
  }
}

export async function recordPractice(practiceData) {
  try {
    return await api.recordPractice(practiceData);
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    const history = readList('mock_interview_history');
    const record = { ...practiceData, _id: `mock-${Date.now()}`, createdAt: new Date().toISOString(), attempts: 1, __mock: true };
    saveList('mock_interview_history', [record, ...history]);
    return { data: { record } };
  }
}

export const evaluateInterviewAnswer = api.evaluateInterviewAnswer;
export const evaluateCodingAnswer = api.evaluateCodingAnswer;
