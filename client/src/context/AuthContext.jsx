import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

// user = { id, role: 'admin' | 'teacher' | 'student', name, email, ... }
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, ask the server whether the browser's cookie is still a valid session
  useEffect(() => {
    authService.me().then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  // The API client fires this event whenever any request returns 401 (expired session)
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener('auth:unauthorized', onExpired);
    return () => window.removeEventListener('auth:unauthorized', onExpired);
  }, []);

  const login = useCallback(async (email, password, role) => {
    const u = await authService.login(email, password, role);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    try { await authService.logout(); } finally { setUser(null); }
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
