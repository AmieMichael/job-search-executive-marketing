import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface SearchParams {
  keywords: string;
  location: string;
  salaryMin: string;
  fullTime: boolean;
  partTime: boolean;
  contract: boolean;
}

interface Preferences {
  keywords: string;
  location: string;
  salaryMin: number | null;
  remoteOk: boolean;
  fullTime: boolean;
  partTime: boolean;
  contract: boolean;
}

export const jobService = {
  searchJobs: async (params: SearchParams) => {
    const response = await api.get('/jobs/search', { params });
    return response.data;
  },

  getSavedJobs: async () => {
    const response = await api.get('/jobs/saved');
    return response.data;
  },

  markJobAsApplied: async (jobId: string) => {
    const response = await api.post(`/jobs/${jobId}/apply`);
    return response.data;
  },

  saveJob: async (jobId: string) => {
    const response = await api.post(`/jobs/${jobId}/save`);
    return response.data;
  },

  submitFeedback: async (jobId: string, rating: number, feedback: string) => {
    const response = await api.post(`/jobs/${jobId}/feedback`, { rating, feedback });
    return response.data;
  },

  scrapeCareerPages: async () => {
    const response = await api.post('/jobs/scrape-careers');
    return response.data;
  },
};

export const preferencesService = {
  getPreferences: async () => {
    const response = await api.get('/preferences');
    return response.data;
  },

  savePreferences: async (preferences: Preferences) => {
    const response = await api.post('/preferences', preferences);
    return response.data;
  },
};

export default api;