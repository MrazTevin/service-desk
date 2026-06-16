import { USERS, type User, type UserRole } from "./mock-data";

export interface AuthSession {
  userId: string;
  role: UserRole;
  loginTime: string;
}

const SESSION_KEY = "workflex_session";
const REMEMBER_KEY = "workflex_remember";

// Mock passwords — in real app these would be hashed server-side
export const MOCK_CREDENTIALS: Record<string, string> = {
  "alex@workflex.io": "admin123",
  "sara@workflex.io": "agent123",
  "james@workflex.io": "agent123",
  "priya@workflex.io": "review123",
  "tom@workflex.io": "agent123",
  "lena@workflex.io": "agent123",
};

export function login(
  email: string,
  password: string,
  remember: boolean,
): User | null {
  const expected = MOCK_CREDENTIALS[email.toLowerCase()];
  if (!expected || expected !== password) return null;

  const user = USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return null;

  const session: AuthSession = {
    userId: user.id,
    role: user.role,
    loginTime: new Date().toISOString(),
  };

  // Session storage = tab-only, localStorage = persisted across tabs
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  if (remember) {
    localStorage.setItem(REMEMBER_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(REMEMBER_KEY);
  }

  return user;
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(REMEMBER_KEY);
}

export function getSession(): AuthSession | null {
  if (typeof window === "undefined") return null;

  // Check session storage first (current tab)
  const session = sessionStorage.getItem(SESSION_KEY);
  if (session) {
    try {
      return JSON.parse(session);
    } catch {
      /* ignore */
    }
  }

  // Fall back to localStorage (remember me)
  const remembered = localStorage.getItem(REMEMBER_KEY);
  if (remembered) {
    try {
      const parsed = JSON.parse(remembered);
      // Restore into session storage
      sessionStorage.setItem(SESSION_KEY, remembered);
      return parsed;
    } catch {
      /* ignore */
    }
  }

  return null;
}

export function getCurrentUser(): User | null {
  const session = getSession();
  if (!session) return null;
  return USERS.find((u) => u.id === session.userId) ?? null;
}

// Role-based access control
export const ROLE_ACCESS: Record<UserRole, string[]> = {
  admin: [
    "dashboard",
    "inbox",
    "technician",
    "admin",
    "notifications",
    "settings",
  ],
  agent: ["dashboard", "inbox", "technician", "notifications"],
  reviewer: ["dashboard", "inbox", "notifications"],
  viewer: ["dashboard", "notifications"],
};

export function canAccess(role: UserRole, view: string): boolean {
  return ROLE_ACCESS[role]?.includes(view) ?? false;
}
