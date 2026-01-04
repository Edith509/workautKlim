import React, { createContext, useContext, useEffect, useState } from 'react';

// API base: prefer explicit VITE_API_BASE_URL (for public tunnels), fallback to relative /api
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string) || '/api';

interface User {
  _id: string;
  telegramId?: number;
  username?: string;
  firstName?: string;
  lastName?: string;
  role?: 'USER' | 'TRAINER' | 'ADMIN';
}

type AuthStatus = 'loading' | 'unauth' | 'auth';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  status: AuthStatus;
  loginWithInitData: (initData: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [status, setStatus] = useState<AuthStatus>('loading');

  // когда меняется токен — пробуем подтянуть пользователя
  useEffect(() => {
    if (token) {
      setStatus('loading');
      localStorage.setItem('token', token);

      fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then((data) => {
          if (data && data.user) {
            setUser(data.user);
            setStatus('auth');
          } else {
            setUser(null);
            setStatus('unauth');
          }
        })
        .catch((e) => {
          console.error(e);
          setUser(null);
          setToken(null);
          setStatus('unauth');
        });
    } else {
      localStorage.removeItem('token');
      setUser(null);
      // если токена нет — пока считаем, что не авторизованы
      setStatus('unauth');
    }
  }, [token]);

  // авто-логин через Telegram WebApp.initData при первом заходе
  useEffect(() => {
    // если токен уже есть — ничего не делаем
    if (token) return;

    if (typeof window === 'undefined') return;
    const tg = (window as any).Telegram?.WebApp;

    if (tg && typeof tg.initData === 'string' && tg.initData.length > 0) {
      // мы в мини-апе, есть initData — пробуем залогиниться
      setStatus('loading');

      // Attempt normal login, if it fails with Invalid initData hash in DEV,
      // automatically request a dev initData and retry once (makes testing painless)
      (async () => {
        try {
          await loginWithInitData(tg.initData);
        } catch (err: any) {
          console.error('Telegram auto login error', err);

          // If in dev, try to auto-generate initData and login (one retry)
          if (import.meta.env.DEV) {
            try {
              console.log('DEV: attempting fallback login via /api/dev/initdata');
              const resp = await fetch(`/api/dev/initdata`);
              if (resp.ok) {
                const body = await resp.json();
                if (body?.initData) {
                  await loginWithInitData(body.initData);
                  return;
                }
              }
            } catch (e) {
              console.error('DEV fallback failed', e);
            }
          }

          setStatus('unauth');
        }
      })();
    } else {
      // не Телега и токена нет — просто не авторизованы
      if (status === 'loading') {
        setStatus('unauth');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // запускаем один раз при старте

  async function loginWithInitData(initData: string) {
    const res = await fetch(`${API_BASE}/auth/telegram`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initData }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => null);
      throw new Error(err?.message || 'Login failed');
    }

    const data = await res.json();
    setToken(data.token);
    setUser(data.user);
    setStatus('auth');
  }

  function logout() {
    setToken(null);
    setUser(null);
    setStatus('unauth');
  }

  async function refresh() {
    if (!token) return;
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setToken(null);
      setUser(null);
      setStatus('unauth');
      return;
    }
    const data = await res.json();
    setUser(data.user);
    setStatus('auth');
  }

  return (
    <AuthContext.Provider value={{ user, token, status, loginWithInitData, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}
