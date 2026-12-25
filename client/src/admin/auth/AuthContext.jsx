import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiGet, apiPost } from '../../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', user: null });

  useEffect(() => {
    apiGet('/auth/me')
      .then((d) => setState({ status: 'ready', user: d.user }))
      .catch(() => setState({ status: 'ready', user: null }));
  }, []);

  useEffect(() => {
    const onExpired = () => setState({ status: 'ready', user: null });
    window.addEventListener('buna:unauthorized', onExpired);
    return () => window.removeEventListener('buna:unauthorized', onExpired);
  }, []);

  const login = useCallback(async (email, password) => {
    const d = await apiPost('/auth/login', { email, password });
    setState({ status: 'ready', user: d.user });
    return d.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiPost('/auth/logout', undefined);
    } finally {
      setState({ status: 'ready', user: null });
    }
  }, []);

  const value = useMemo(() => ({ ...state, login, logout, isSuperAdmin: state.user?.role === 'SUPER_ADMIN' }), [state, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
