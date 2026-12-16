import api from './api';

const d = (r) => r.data.data;
export const getMyProfile = () => api.get('/me/profile').then(d);
export const getMyAttendance = () => api.get('/me/attendance').then(d);
export const getMyMarks = () => api.get('/me/marks').then(d);
export const verifyStudent = (studentId) => api.get(`/public/verify/${encodeURIComponent(studentId)}`).then(d);
