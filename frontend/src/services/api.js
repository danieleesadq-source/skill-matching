// Local dev uses Vite's proxy (see vite.config.js) so '/api' is enough.
// In production (Render), set VITE_API_BASE_URL to the deployed backend's
// full URL, e.g. https://your-app.onrender.com/api
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Helper function for handling HTTP requests with error checking.
 */
async function fetchJSON(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMsg = data.detail || data.message || `API error (${response.status})`;
      throw new Error(errorMsg);
    }

    return data;
  } catch (err) {
    console.error(`API Error on ${endpoint}:`, err);
    throw err;
  }
}

/**
 * API Service Export
 */
export const api = {
  // System Health
  async getHealth() {
    return fetchJSON('/health');
  },

  // Candidates
  async getCandidates(query = '', skill = '', limit = 50) {
    const params = new URLSearchParams();
    if (query) params.append('q', query);
    if (skill) params.append('skill', skill);
    if (limit) params.append('limit', limit);
    return fetchJSON(`/candidates?${params.toString()}`);
  },

  async getCandidate(candidateId) {
    return fetchJSON(`/candidates/${encodeURIComponent(candidateId)}`);
  },

  async createCandidate(candidateData) {
    return fetchJSON('/candidates', {
      method: 'POST',
      body: JSON.stringify(candidateData),
    });
  },

  // Jobs
  async getJobs(query = '', location = '', limit = 50) {
    const params = new URLSearchParams();
    if (query) params.append('q', query);
    if (location) params.append('location', location);
    if (limit) params.append('limit', limit);
    return fetchJSON(`/jobs?${params.toString()}`);
  },

  async getJob(jobId) {
    return fetchJSON(`/jobs/${encodeURIComponent(jobId)}`);
  },

  async createJob(jobData) {
    return fetchJSON('/jobs', {
      method: 'POST',
      body: JSON.stringify(jobData),
    });
  },

  // Matching Engine (Core Cypher Queries)

  // Query 2: Ranked Skill-Overlap Matching
  async getCandidateJobMatches(candidateId, limit = 10) {
    return fetchJSON(`/matches/candidate/${encodeURIComponent(candidateId)}/jobs?limit=${limit}`);
  },

  // Query 1: Multi-Hop Traversal to Companies & Skills
  async getCandidateCompanyMatches(candidateId) {
    return fetchJSON(`/matches/candidate/${encodeURIComponent(candidateId)}/companies`);
  },

  // Query 3: Location + Proficiency Filtered Candidates for Job
  async getJobCandidateMatches(jobId, limit = 10) {
    return fetchJSON(`/matches/job/${encodeURIComponent(jobId)}/candidates?limit=${limit}`);
  },
};
