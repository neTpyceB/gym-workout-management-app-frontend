import { create } from 'zustand';

export type AuthenticatedUser = {
  email: string;
  id: string;
  name: string;
  role: 'Owner' | 'Trainer';
};

type AuthState = {
  clearSession: () => void;
  pendingToken: string | null;
  setPendingToken: (token: string | null) => void;
  setSession: (session: { token: string; user: AuthenticatedUser }) => void;
  token: string | null;
  user: AuthenticatedUser | null;
};

export const useAuthStore = create<AuthState>((set) => ({
  clearSession: () => {
    set({
      pendingToken: null,
      token: null,
      user: null,
    });
  },
  pendingToken: null,
  setPendingToken: (token) => {
    set({
      pendingToken: token,
    });
  },
  setSession: ({ token, user }) => {
    set({
      pendingToken: null,
      token,
      user,
    });
  },
  token: null,
  user: null,
}));
