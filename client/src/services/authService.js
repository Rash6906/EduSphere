import api from './api';

export const login = (email, password, role) => api.post('/auth/login', { email, password, role }).then((r) => r.data.data.user);
export const me = () => api.get('/auth/me').then((r) => r.data.data.user);
export const logout = () => api.post('/auth/logout');
export const changePassword = (currentPassword, newPassword) => api.put('/auth/password', { currentPassword, newPassword });
