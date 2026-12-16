import api from './api';

const get = (path) => api.get(`/dashboard/${path}`).then((r) => r.data.data);

export const getStats = () => get('stats');
export const getDepartmentStats = () => get('department-stats');
export const getGenderStats = () => get('gender-stats');
export const getYearStats = () => get('year-stats');
export const getAdmissionTrends = () => get('admission-trends');
export const getRecentStudents = (limit = 6) => api.get('/dashboard/recent-students', { params: { limit } }).then((r) => r.data.data);
