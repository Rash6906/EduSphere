import api from './api';

const clean = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

export const getStudents = (params) => api.get('/students', { params: clean(params) }).then((r) => r.data);
export const getStudent = (id) => api.get(`/students/${id}`).then((r) => r.data.data);
export const createStudent = (formData) => api.post('/students', formData).then((r) => r.data);
export const updateStudent = (id, formData) => api.put(`/students/${id}`, formData).then((r) => r.data);
export const deleteStudent = (id) => api.delete(`/students/${id}`).then((r) => r.data);
export const resetStudentPassword = (id) => api.post(`/students/${id}/reset-password`).then((r) => r.data.data);
