import { resumeHistory } from '../data/resumeData';
import apiClient from './apiClient';

const isUnavailable = (error) => !error.response || error.response.status === 404 || error.response.status >= 500;

const userKey = () => {
  try {
    const user = JSON.parse(localStorage.getItem('skillbridge_user') || '{}');
    return user._id || user.id || user.email || 'anonymous';
  } catch {
    return 'anonymous';
  }
};

const mockStorageKey = () => `skillbridge_mock_resumes_${encodeURIComponent(userKey())}`;

const createMockHistory = () => resumeHistory.map((item) => ({
  _id: item.id,
  originalFileName: item.fileName,
  uploadDate: item.uploadedAt,
  createdAt: item.uploadedAt,
  targetRole: 'Frontend Developer',
  atsResult: item.status === 'analyzed' ? { atsScore: item.atsScore, role: 'Frontend Developer' } : null,
  parsedData: { skills: [] },
  __mock: true,
}));

const readMockHistory = () => {
  try {
    const saved = localStorage.getItem(mockStorageKey());
    if (saved) return JSON.parse(saved);
  } catch {
    return createMockHistory();
  }
  const initial = createMockHistory();
  localStorage.setItem(mockStorageKey(), JSON.stringify(initial));
  return initial;
};

const writeMockHistory = (resumes) => {
  localStorage.setItem(mockStorageKey(), JSON.stringify(resumes));
  return resumes;
};

export async function getResumeHistory() {
  try {
    const response = await apiClient.get('/resume');
    return response.data?.resumes || [];
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    return readMockHistory();
  }
}

export async function deleteResume(id) {
  const localRecords = readMockHistory();
  if (localRecords.some((resume) => resume._id === id && resume.__mock)) {
    return writeMockHistory(localRecords.filter((resume) => resume._id !== id));
  }
  await apiClient.delete(`/resume/${id}`);
  return getResumeHistory();
}

export async function uploadResume(file, onUploadProgress) {
  const formData = new FormData();
  formData.append('resume', file);
  return apiClient.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (event) => {
      if (event.total) onUploadProgress?.(Math.round((event.loaded * 100) / event.total));
    },
  });
}

export async function analyzeResume({ resumeId, targetRole, experienceLevel }) {
  return apiClient.post('/resume/analyze', { resumeId, targetRole, experienceLevel });
}

