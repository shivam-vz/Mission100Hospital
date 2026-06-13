// ═══════════════════════════════════════════════════
// Mission100 — Auth State Hook (lightweight Zustand-like)
// ═══════════════════════════════════════════════════

import { useState, useEffect, useCallback, useMemo, createContext, useContext, ReactNode } from 'react';
import api from '../services/api';

interface User {
  id: string;
  email: string;
  role: string;
  phone?: string;
  profile?: {
    firstName: string;
    lastName: string;
    avatarUrl?: string;
    dateOfBirth?: string;
    gender?: string;
    bloodGroup?: string;
    height?: number;
    weight?: number;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    emergencyContact?: string;
    emergencyPhone?: string;
  };
  doctor?: any;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  googleLogin: (credential: string) => Promise<void>;
  phoneOTPLogin: (phone: string, otp: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      api.getMe()
        .then(res => {
          if (res.data) {
            setUser(res.data);
            localStorage.setItem('user', JSON.stringify(res.data));
          } else {
            // 304 cached or malformed response — keep user from localStorage
            const stored = localStorage.getItem('user');
            if (stored) {
              try { setUser(JSON.parse(stored)); } catch { setUser(null); }
            }
          }
        })
        .catch(() => {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password);
    localStorage.setItem('accessToken', res.data.accessToken);
    localStorage.setItem('refreshToken', res.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    setUser(res.data.user);
  }, []);

  const googleLogin = useCallback(async (credential: string) => {
    const res = await api.googleLogin(credential);
    localStorage.setItem('accessToken', res.data.accessToken);
    localStorage.setItem('refreshToken', res.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    setUser(res.data.user);
  }, []);

  const phoneOTPLogin = useCallback(async (phone: string, otp: string) => {
    const res = await api.verifyOTP(phone, otp);
    localStorage.setItem('accessToken', res.data.accessToken);
    localStorage.setItem('refreshToken', res.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    setUser(res.data.user);
  }, []);

  const register = useCallback(async (data: any) => {
    const res = await api.register(data);
    localStorage.setItem('accessToken', res.data.accessToken);
    localStorage.setItem('refreshToken', res.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    setUser(res.data.user);
  }, []);

  const logout = useCallback(async () => {
    try { await api.logout(); } catch { }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.getMe();
      if (res.data) {
        setUser(res.data);
        localStorage.setItem('user', JSON.stringify(res.data));
      }
    } catch {
      // Silently fail — user stays as-is
    }
  }, []);

  const contextValue = useMemo(() => ({
    user, loading, login, googleLogin, phoneOTPLogin, register, logout, refreshUser, isAuthenticated: !!user,
  }), [user, loading, login, googleLogin, phoneOTPLogin, register, logout, refreshUser]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export default useAuth;
