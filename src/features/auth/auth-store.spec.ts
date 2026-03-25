describe('auth-store', () => {
  type StoreModule = {
    useAuthStore: {
      getState: () => {
        clearSession: () => void;
        setSession: (session: {
          token: string;
          user: {
            email: string;
            id: string;
            name: string;
            role: 'Trainer';
          };
        }) => void;
        token: string | null;
        user: {
          email: string;
          id: string;
          name: string;
          role: 'Trainer';
        } | null;
      };
    };
  };

  beforeEach(() => {
    window.localStorage.clear();
    jest.resetModules();
  });

  it('loads the stored session on startup', () => {
    window.localStorage.setItem(
      'gym-workout-management-auth-session',
      JSON.stringify({
        token: 'persisted-token',
        user: {
          email: 'trainer@adlerclub.tech',
          id: 'trainer-1',
          name: 'Trainer',
          role: 'Trainer',
        },
      }),
    );

    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { useAuthStore } = require('./auth-store') as StoreModule;

      expect(useAuthStore.getState().token).toBe('persisted-token');
      expect(useAuthStore.getState().user).toEqual({
        email: 'trainer@adlerclub.tech',
        id: 'trainer-1',
        name: 'Trainer',
        role: 'Trainer',
      });
    });
  });

  it('persists and clears the session explicitly', () => {
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { useAuthStore } = require('./auth-store') as StoreModule;

      useAuthStore.getState().setSession({
        token: 'session-token',
        user: {
          email: 'trainer@adlerclub.tech',
          id: 'trainer-1',
          name: 'Trainer',
          role: 'Trainer',
        },
      });

      expect(window.localStorage.getItem('gym-workout-management-auth-session')).toContain(
        'session-token',
      );

      useAuthStore.getState().clearSession();

      expect(window.localStorage.getItem('gym-workout-management-auth-session')).toBeNull();
      expect(useAuthStore.getState().token).toBeNull();
      expect(useAuthStore.getState().user).toBeNull();
    });
  });

  it('hydrates the session into the current store state', () => {
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { useAuthStore } = require('./auth-store') as StoreModule;

      window.localStorage.setItem(
        'gym-workout-management-auth-session',
        JSON.stringify({
          token: 'hydrated-token',
          user: {
            email: 'trainer@adlerclub.tech',
            id: 'trainer-1',
            name: 'Trainer',
            role: 'Trainer',
          },
        }),
      );

      useAuthStore.getState().clearSession();
      window.localStorage.setItem(
        'gym-workout-management-auth-session',
        JSON.stringify({
          token: 'hydrated-token',
          user: {
            email: 'trainer@adlerclub.tech',
            id: 'trainer-1',
            name: 'Trainer',
            role: 'Trainer',
          },
        }),
      );
      useAuthStore.getState().hydrateSession();

      expect(useAuthStore.getState().token).toBe('hydrated-token');
      expect(useAuthStore.getState().user?.role).toBe('Trainer');
    });
  });

  it('falls back to global storage when window is unavailable', () => {
    const originalWindow = globalThis.window;
    const originalStorage = globalThis.localStorage;
    const storage = {
      getItem: jest.fn().mockReturnValue(
        JSON.stringify({
          token: 'global-token',
          user: {
            email: 'trainer@adlerclub.tech',
            id: 'trainer-1',
            name: 'Trainer',
            role: 'Trainer',
          },
        }),
      ),
      removeItem: jest.fn(),
      setItem: jest.fn(),
    };

    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: storage,
    });

    try {
      jest.isolateModules(() => {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { useAuthStore } = require('./auth-store') as StoreModule;

        expect(useAuthStore.getState().token).toBe('global-token');

        useAuthStore.getState().setSession({
          token: 'session-token',
          user: {
            email: 'trainer@adlerclub.tech',
            id: 'trainer-1',
            name: 'Trainer',
            role: 'Trainer',
          },
        });
        useAuthStore.getState().clearSession();

        expect(storage.getItem).toHaveBeenCalledWith('gym-workout-management-auth-session');
        expect(storage.setItem).toHaveBeenCalledWith(
          'gym-workout-management-auth-session',
          expect.stringContaining('session-token'),
        );
        expect(storage.removeItem).toHaveBeenCalledWith('gym-workout-management-auth-session');
      });
    } finally {
      Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: originalWindow,
      });
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: originalStorage,
      });
    }
  });
});
