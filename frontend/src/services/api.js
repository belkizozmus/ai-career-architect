import axios from 'axios';

const getCleanBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_BASE_URL || '';
  return envUrl.endsWith('/') ? `${envUrl}api` : `${envUrl}/api`;
};

const API_BASE_URL = getCleanBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const getUserProfile = async () => {
  const response = await api.get('/users/profile');
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post('/auth/signin', credentials);
  return response.data;
};

export const registerUser = async (userData) => {
  const response = await api.post('/auth/signup', userData);
  return response.data;
};

export const changePassword = async (oldPassword, newPassword) => {
  const response = await api.post('/users/change-password', { oldPassword, newPassword });
  return response.data;
};

export const getDashboardStats = async () => {
  const response = await api.get('/dashboard/stats');
  return response.data;
};

export const analyzeCv = async (file) => {
  const formData = new FormData();
  formData.append("file", selectedFile); 

  const response = await api.post('/cv/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getCvById = async (id) => {
  const response = await api.get(`/cv/${id}`);
  return response.data;
};

export const deleteCv = async (id) => {
  const response = await api.delete(`/cv/${id}`);
  return response.data;
};

export const getAnalysisHistory = async () => {
  const response = await api.get('/cv/all');
  return response.data;
};

export const matchJobWithCv = async (cvId, jobDescription) => {
  const response = await api.post(`/job-match/${cvId}`, { jobDescription });
  return response.data;
};

export const getJobMatchHistory = async () => {
  const response = await api.get('/job-match/history');
  return response.data;
};

export const getJobMatchById = async (id) => {
  const response = await api.get(`/job-match/${id}`);
  return response.data;
};

export const deleteJobMatch = async (id) => {
  const response = await api.delete(`/job-match/${id}`);
  return response.data;
};

export const startInterview = async (cvId, jobMatchId) => {
  const response = await api.post('/interviews/start', { cvId, jobMatchId });
  return response.data;
};

export const sendInterviewReply = async (sessionId, answer) => {
  const response = await api.post(`/interviews/${sessionId}/reply`, { answer });
  return response.data;
};

export const getInterviewMessages = async (sessionId) => {
  const response = await api.get(`/interviews/${sessionId}/messages`);
  return response.data;
};

export const getInterviewReport = async (sessionId) => {
  const response = await api.get(`/interviews/${sessionId}/report`);
  return response.data;
};