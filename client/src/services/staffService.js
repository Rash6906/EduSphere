import api from './api';

const d = (r) => r.data.data;

// teachers (admin)
export const getTeachers = () => api.get('/teachers').then(d);
export const createTeacher = (p) => api.post('/teachers', p).then((r) => r.data);
export const updateTeacher = (id, p) => api.put(`/teachers/${id}`, p).then((r) => r.data);
export const deleteTeacher = (id) => api.delete(`/teachers/${id}`).then((r) => r.data);
export const resetTeacherPassword = (id) => api.post(`/teachers/${id}/reset-password`).then(d);

// subjects (admin: all, teacher: own)
export const getSubjects = () => api.get('/subjects').then(d);
export const createSubject = (p) => api.post('/subjects', p).then((r) => r.data);
export const updateSubject = (id, p) => api.put(`/subjects/${id}`, p).then((r) => r.data);
export const deleteSubject = (id) => api.delete(`/subjects/${id}`).then((r) => r.data);

// attendance
export const getAttendanceSheet = (subject_id, date) => api.get('/attendance', { params: { subject_id, date } }).then(d);
export const saveAttendance = (payload) => api.post('/attendance', payload).then((r) => r.data);
export const getAttendanceSummary = (subject_id) => api.get('/attendance/summary', { params: { subject_id } }).then(d);

// marks
export const getMarksSheet = (subject_id, exam_type) => api.get('/marks', { params: { subject_id, exam_type } }).then(d);
export const saveMarks = (payload) => api.post('/marks', payload).then((r) => r.data);

export const EXAM_TYPES = ['Internal 1', 'Internal 2', 'Assignment', 'Model Exam', 'Semester'];
