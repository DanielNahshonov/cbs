import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '../types';
import { authApi } from '../services/api/auth';
import { AUTH_CONFIG } from '../constants';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthContextValue extends AuthState {
  login: (token: string, user: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_STORAGE_KEY);
    if (!token) {
      setState({ user: null, isLoading: false, isAuthenticated: false });
      return;
    }
    try {
      const user = await authApi.getCurrentUser();
      setState({ user, isLoading: false, isAuthenticated: true });
    } catch {
      localStorage.removeItem(AUTH_CONFIG.TOKEN_STORAGE_KEY);
      setState({ user: null, isLoading: false, isAuthenticated: false });
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback((token: string, user: User) => {
    localStorage.setItem(AUTH_CONFIG.TOKEN_STORAGE_KEY, token);
    setState({ user, isLoading: false, isAuthenticated: true });
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    } finally {
      localStorage.removeItem(AUTH_CONFIG.TOKEN_STORAGE_KEY);
      setState({ user: null, isLoading: false, isAuthenticated: false });
    }
  }, []);

  const hasPermission = useCallback(
    (permission: string) => {
      if (!state.user?.permissions) return false;
      return (state.user.permissions as readonly string[]).includes(permission);
    },
    [state.user]
  );

  const hasAnyPermission = useCallback(
    (permissions: string[]) => {
      return permissions.some((p) => hasPermission(p));
    },
    [hasPermission]
  );

  const value: AuthContextValue = {
    ...state,
    login,
    logout,
    refreshUser,
    hasPermission,
    hasAnyPermission,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function useHasPermission(permission: string): boolean {
  const { hasPermission } = useAuth();
  return hasPermission(permission);
}
