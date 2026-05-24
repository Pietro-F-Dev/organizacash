import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authService } from '@/services/auth.service';
import type { User } from '@/types';

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  isFirebaseConfigured: boolean;
  signIn: () => Promise<void>;
  signInDemo: () => void;
  signOut: () => Promise<void>;
  updatePhoto: (file: File) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface Props {
  children: ReactNode;
}

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = authService.subscribe((u) => {
      setUser(u);
      setLoading(false);
    });
    // Auto-resume demo session if Firebase isn't configured
    if (!authService.isConfigured) {
      try {
        const raw = window.localStorage.getItem('oc.demoUser');
        if (raw) setUser(JSON.parse(raw) as User);
      } catch {
        /* ignore */
      }
    }
    return unsub;
  }, []);

  const signIn = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      await authService.signInWithGoogle();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Falha ao entrar.';
      setError(msg);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const signInDemo = useCallback(() => {
    const u = authService.mockUser();
    setUser(u);
    try {
      window.localStorage.setItem('oc.demoUser', JSON.stringify(u));
    } catch {
      /* ignore */
    }
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setUser(null);
    try {
      window.localStorage.removeItem('oc.demoUser');
    } catch {
      /* ignore */
    }
  }, []);

  const updatePhoto = useCallback(async (file: File) => {
    const url = await authService.updatePhoto(file);
    setUser((prev) => prev ? { ...prev, photoURL: url } : prev);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      error,
      isFirebaseConfigured: authService.isConfigured,
      signIn,
      signInDemo,
      signOut,
      updatePhoto,
    }),
    [user, loading, error, signIn, signInDemo, signOut, updatePhoto],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
