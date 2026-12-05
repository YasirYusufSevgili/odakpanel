import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { createEmptyUserData } from '../data/seedData';
import {
  clearSession,
  ensureDemoUser,
  getSessionUserId,
  getUsers,
  saveUserData,
  saveUsers,
  setSession,
  toSafeUser,
} from '../services/storage';
import type { SafeUser, UserAccount } from '../types';
import { generateId, generateSalt, hashPassword } from '../utils/crypto';

export interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: SafeUser | null;
  isReady: boolean;
  login: (username: string, password: string, rememberMe: boolean) => Promise<AuthResult>;
  register: (fullName: string, username: string, password: string) => Promise<AuthResult>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      await ensureDemoUser();
      const sessionId = getSessionUserId();
      if (sessionId) {
        const users = getUsers();
        const found = users.find((u) => u.id === sessionId);
        if (found && active) {
          setUser(toSafeUser(found));
        } else {
          clearSession();
        }
      }
      if (active) setIsReady(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (usernameInput: string, password: string, rememberMe: boolean): Promise<AuthResult> => {
      const normalized = usernameInput.trim().toLowerCase();
      if (!normalized || !password) {
        return { ok: false, error: 'Lütfen tüm alanları doldurun.' };
      }

      const users = getUsers();
      const account = users.find((u) => u.username.toLowerCase() === normalized);
      if (!account) {
        return { ok: false, error: 'Kullanıcı bulunamadı.' };
      }

      const computedHash = await hashPassword(password, account.salt);
      if (computedHash !== account.passwordHash) {
        return { ok: false, error: 'Hatalı şifre. Lütfen tekrar deneyin.' };
      }

      setSession(account.id, rememberMe);
      setUser(toSafeUser(account));
      return { ok: true };
    },
    []
  );

  const register = useCallback(
    async (fullNameInput: string, usernameInput: string, password: string): Promise<AuthResult> => {
      const fullName = fullNameInput.trim();
      const username = usernameInput.trim();
      if (!fullName || !username || !password) {
        return { ok: false, error: 'Lütfen tüm alanları doldurun.' };
      }

      if (password.length < 4) {
        return { ok: false, error: 'Şifre en az 4 karakter olmalıdır.' };
      }

      const users = getUsers();
      const exists = users.some(
        (u) => u.username.toLowerCase() === username.toLowerCase()
      );
      if (exists) {
        return { ok: false, error: 'Bu kullanıcı adı veya e-posta zaten alınmış.' };
      }

      const id = generateId();
      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);

      const newAccount: UserAccount = {
        id,
        fullName,
        username,
        passwordHash,
        salt,
        createdAt: new Date().toISOString(),
      };

      saveUsers([...users, newAccount]);
      saveUserData(id, createEmptyUserData());
      setSession(id, true);
      setUser(toSafeUser(newAccount));
      return { ok: true };
    },
    []
  );

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isReady, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
