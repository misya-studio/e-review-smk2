import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase.ts';
import { syncUserProfile } from '../lib/firestoreService.ts';

export const ALLOWED_EMAIL = 'smk2.slk@gmail.com';

function isAllowedUser(candidate: User | null): boolean {
  if (!candidate || !candidate.email || !candidate.emailVerified) return false;
  return candidate.email.toLowerCase() === ALLOWED_EMAIL;
}

interface AuthContextValue {
  user: User | null;
  isAuthorized: boolean;
  authReady: boolean;
  authError: string | null;
  deniedEmail: string | null;
  isSigningIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  getIdToken: () => Promise<string>;
  clearAuthError: () => void;
  clearDeniedEmail: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [deniedEmail, setDeniedEmail] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (nextUser && !isAllowedUser(nextUser)) {
        const attemptedEmail = nextUser.email || 'akun ini';
        setUser(null);
        setDeniedEmail(attemptedEmail);
        setAuthError(null);
        setAuthReady(true);
        try {
          await signOut(auth);
        } catch (err) {
          console.error('Gagal mengeluarkan akun tidak diizinkan:', err);
        }
        return;
      }

      setUser(nextUser);
      setAuthReady(true);
      if (nextUser && nextUser.email && nextUser.emailVerified) {
        setAuthError(null);
        setDeniedEmail(null);
        try {
          await syncUserProfile(
            nextUser.uid,
            nextUser.displayName || nextUser.email.split('@')[0],
            nextUser.email
          );
        } catch (err) {
          console.error('Gagal menyinkronkan profil pengguna:', err);
        }
      }
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    setDeniedEmail(null);
    setIsSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!isAllowedUser(cred.user)) {
        const attemptedEmail = cred.user.email || 'akun ini';
        setUser(null);
        setDeniedEmail(attemptedEmail);
        await signOut(auth);
      }
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else {
        setAuthError(
          'Gagal masuk dengan Google. Pastikan pop-up browser tidak diblokir dan coba lagi.'
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch {
      setAuthError('Gagal keluar dari akun. Silakan muat ulang halaman.');
    }
  };

  const getIdToken = async (): Promise<string> => {
    const activeUser = auth.currentUser;
    if (!activeUser || !isAllowedUser(activeUser)) {
      throw new Error(`Silakan masuk dengan akun ${ALLOWED_EMAIL} terlebih dahulu.`);
    }
    return activeUser.getIdToken();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthorized: isAllowedUser(user),
        authReady,
        authError,
        deniedEmail,
        isSigningIn,
        signInWithGoogle,
        signOutUser,
        getIdToken,
        clearAuthError: () => setAuthError(null),
        clearDeniedEmail: () => setDeniedEmail(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return ctx;
}
