import { create } from 'zustand';

export type AuthenticatedUser = {
  email: string;
  id: string;
  name: string;
  role: 'Owner' | 'Trainer';
};

const storageKey = 'gym-workout-management-auth-session';

type StoredSession = {
  token: string;
  user: AuthenticatedUser;
};

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }

  return globalThis.localStorage;
}

function readStoredSession(): StoredSession | null {
  const storedValue = getStorage()?.getItem(storageKey);

  if (!storedValue) {
    return null;
  }

  return JSON.parse(storedValue) as StoredSession;
}

function writeStoredSession(session: StoredSession) {
  getStorage()?.setItem(storageKey, JSON.stringify(session));
}

function clearStoredSession() {
  getStorage()?.removeItem(storageKey);
}

const storedSession = readStoredSession();

type AuthState = {
  clearSession: () => void;
  hydrateSession: () => void;
  pendingToken: string | null;
  setPendingToken: (token: string | null) => void;
  setSession: (session: { token: string; user: AuthenticatedUser }) => void;
  token: string | null;
  user: AuthenticatedUser | null;
};

export const useAuthStore = create<AuthState>((set) => ({
  clearSession: () => {
    clearStoredSession();
    set({
      pendingToken: null,
      token: null,
      user: null,
    });
  },
  hydrateSession: () => {
    const session = readStoredSession();

    set({
      token: session?.token ?? null,
      user: session?.user ?? null,
    });
  },
  pendingToken: null,
  setPendingToken: (token) => {
    set({
      pendingToken: token,
    });
  },
  setSession: ({ token, user }) => {
    writeStoredSession({ token, user });
    set({
      pendingToken: null,
      token,
      user,
    });
  },
  token: storedSession?.token ?? null,
  user: storedSession?.user ?? null,
}));
