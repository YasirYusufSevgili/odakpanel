import {
  DEMO_FULL_NAME,
  DEMO_PASSWORD,
  DEMO_USERNAME,
  DEMO_USER_ID,
  createDemoUserData,
  createEmptyUserData,
} from '../data/seedData';
import type { SafeUser, UserAccount, UserData } from '../types';
import { generateSalt, hashPassword } from '../utils/crypto';

const USERS_KEY = 'pd_users';
const SESSION_KEY = 'pd_session';
const TEMP_SESSION_KEY = 'pd_session_temp';
const DATA_PREFIX = 'pd_data_';
export const THEME_KEY = 'pd_theme';

export function getUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUsers(users: UserAccount[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function toSafeUser(account: UserAccount): SafeUser {
  return {
    id: account.id,
    fullName: account.fullName,
    username: account.username,
    createdAt: account.createdAt,
  };
}

export async function ensureDemoUser(): Promise<void> {
  const users = getUsers();
  const exists = users.some((u) => u.id === DEMO_USER_ID || u.username.toLowerCase() === DEMO_USERNAME);
  if (!exists) {
    const salt = generateSalt();
    const passwordHash = await hashPassword(DEMO_PASSWORD, salt);
    const demoAccount: UserAccount = {
      id: DEMO_USER_ID,
      fullName: DEMO_FULL_NAME,
      username: DEMO_USERNAME,
      passwordHash,
      salt,
      createdAt: new Date().toISOString(),
    };
    saveUsers([...users, demoAccount]);
  }

  const demoDataKey = `${DATA_PREFIX}${DEMO_USER_ID}`;
  if (!localStorage.getItem(demoDataKey)) {
    saveUserData(DEMO_USER_ID, createDemoUserData());
  }
}

export function getSessionUserId(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(TEMP_SESSION_KEY);
  } catch {
    return null;
  }
}

export function setSession(userId: string, rememberMe: boolean): void {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(TEMP_SESSION_KEY);
  if (rememberMe) {
    localStorage.setItem(SESSION_KEY, userId);
  } else {
    sessionStorage.setItem(TEMP_SESSION_KEY, userId);
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(TEMP_SESSION_KEY);
}

export function loadUserData(userId: string): UserData {
  try {
    const raw = localStorage.getItem(`${DATA_PREFIX}${userId}`);
    if (!raw) {
      return userId === DEMO_USER_ID ? createDemoUserData() : createEmptyUserData();
    }
    const parsed = JSON.parse(raw) as Partial<UserData>;
    const fallback = createEmptyUserData();
    return {
      dailyFocus:
        parsed.dailyFocus && typeof parsed.dailyFocus.text === 'string'
          ? {
              text: parsed.dailyFocus.text,
              completed: Boolean(parsed.dailyFocus.completed),
              updatedAt: parsed.dailyFocus.updatedAt || new Date().toISOString(),
            }
          : fallback.dailyFocus,
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      ideas: Array.isArray(parsed.ideas) ? parsed.ideas : [],
      dreams: Array.isArray(parsed.dreams) ? parsed.dreams : [],
      learning: Array.isArray(parsed.learning) ? parsed.learning : [],
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
    };
  } catch {
    return userId === DEMO_USER_ID ? createDemoUserData() : createEmptyUserData();
  }
}

export function saveUserData(userId: string, data: UserData): void {
  localStorage.setItem(`${DATA_PREFIX}${userId}`, JSON.stringify(data));
}

export function exportUserDataJson(user: SafeUser, data: UserData): string {
  const payload = {
    app: 'OdakPanel',
    version: 1,
    exportedAt: new Date().toISOString(),
    user: {
      fullName: user.fullName,
      username: user.username,
    },
    data,
  };
  return JSON.stringify(payload, null, 2);
}

export function validateImportedData(
  parsed: unknown
): { ok: true; data: UserData } | { ok: false; error: string } {
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Geçersiz yedek dosyası formatı.' };
  }

  const record = parsed as Record<string, unknown>;
  const candidate =
    record.data && typeof record.data === 'object'
      ? (record.data as Record<string, unknown>)
      : record;

  const hasValidShape =
    Array.isArray(candidate.projects) &&
    Array.isArray(candidate.ideas) &&
    Array.isArray(candidate.dreams) &&
    Array.isArray(candidate.learning) &&
    Array.isArray(candidate.journal);

  if (!hasValidShape) {
    return {
      ok: false,
      error: 'Yedek dosyasında beklenen veri alanları (projeler, fikirler, hayaller, öğrenilecekler, günlük) bulunamadı.',
    };
  }

  const dailyFocusRaw = candidate.dailyFocus as Record<string, unknown> | undefined;
  const dailyFocus = {
    text: typeof dailyFocusRaw?.text === 'string' ? dailyFocusRaw.text : '',
    completed: Boolean(dailyFocusRaw?.completed),
    updatedAt:
      typeof dailyFocusRaw?.updatedAt === 'string'
        ? dailyFocusRaw.updatedAt
        : new Date().toISOString(),
  };

  return {
    ok: true,
    data: {
      dailyFocus,
      projects: candidate.projects as UserData['projects'],
      ideas: candidate.ideas as UserData['ideas'],
      dreams: candidate.dreams as UserData['dreams'],
      learning: candidate.learning as UserData['learning'],
      journal: candidate.journal as UserData['journal'],
    },
  };
}
