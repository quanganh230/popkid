const BASE_URL = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const text = await res.text();
  if (!text) {
    if (!res.ok) throw new Error(`Server error: ${res.status}`);
    return null;
  }
  try {
    const data = JSON.parse(text);
    if (!res.ok) throw new Error(data.error || `Error: ${res.status}`);
    return data;
  } catch (e) {
    if (e.message.includes('Error')) throw e;
    throw new Error(`Invalid response from server`);
  }
}

export const api = {
  // Auth
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/auth/me'),
  getUsers: () => request('/auth/users'),
  updateUser: (id, data) => request(`/auth/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUser: (id) => request(`/auth/users/${id}`, { method: 'DELETE' }),

  // Surveys
  listSurveys: () => request('/surveys'),
  getSurvey: (id) => request(`/surveys/${id}`),
  createSurvey: (data) => request('/surveys', { method: 'POST', body: JSON.stringify(data) }),
  updateSurvey: (id, data) => request(`/surveys/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSurvey: (id) => request(`/surveys/${id}`, { method: 'DELETE' }),
  respondSurvey: (id, answers) => request(`/surveys/${id}/respond`, { method: 'POST', body: JSON.stringify({ answers }) }),
  getSurveyResponses: (id) => request(`/surveys/${id}/responses`),
  getSurveyStats: () => request('/surveys/stats'),

  // Contests
  listContests: () => request('/contests'),
  getContest: (id) => request(`/contests/${id}`),
  createContest: (data) => request('/contests', { method: 'POST', body: JSON.stringify(data) }),
  updateContest: (id, data) => request(`/contests/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteContest: (id) => request(`/contests/${id}`, { method: 'DELETE' }),
  participateContest: (id, data) => request(`/contests/${id}/participate`, { method: 'POST', body: JSON.stringify(data) }),
  myContests: () => request('/contests/my'),

  // FAQs
  listFaqs: () => request('/faqs'),
  createFaq: (data) => request('/faqs', { method: 'POST', body: JSON.stringify(data) }),
  updateFaq: (id, data) => request(`/faqs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteFaq: (id) => request(`/faqs/${id}`, { method: 'DELETE' }),

  // Notifications
  listNotifications: () => request('/notifications'),
  unreadCount: () => request('/notifications/unread-count'),
  markRead: (id) => request(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllRead: () => request('/notifications/read-all', { method: 'PUT' }),
  deleteNotification: (id) => request(`/notifications/${id}`, { method: 'DELETE' }),

  // Achievements
  listAchievements: () => request('/achievements'),
  myAchievements: () => request('/achievements/my'),
  checkAchievements: (action) => request('/achievements/check', { method: 'POST', body: JSON.stringify({ action }) }),

  // Comments
  listComments: (surveyId) => request(`/comments?survey_id=${surveyId}`),
  createComment: (data) => request('/comments', { method: 'POST', body: JSON.stringify(data) }),
  deleteComment: (id) => request(`/comments/${id}`, { method: 'DELETE' }),

  // Activity Logs (admin)
  listActivityLogs: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/activity-logs${qs ? '?' + qs : ''}`);
  },
  activityLogSummary: () => request('/activity-logs/summary'),
};
