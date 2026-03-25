import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Linking } from 'react-native';

import App, { appQueryClient } from './App';
import { useAuthStore } from './src/features/auth/auth-store';
import { fetchWorkouts } from './src/features/workouts/workouts-api';

jest.mock('./src/features/workouts/workouts-api', () => ({
  fetchWorkouts: jest.fn(),
}));

const mockedOpenUrl = jest.spyOn(Linking, 'openURL').mockResolvedValue();
const mockedFetchWorkouts = fetchWorkouts as jest.MockedFunction<typeof fetchWorkouts>;

function setBrowserLocation(hash = '') {
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: {
      hash,
      origin: 'http://localhost',
      pathname: '/',
      search: '',
    },
  });
  Object.defineProperty(window, 'history', {
    configurable: true,
    value: {
      replaceState: jest.fn(),
    },
  });
}

describe('App', () => {
  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_BASE_URL = 'http://localhost:3000';
    window.localStorage.clear();
    useAuthStore.getState().clearSession();
    appQueryClient.clear();
    mockedOpenUrl.mockClear();
    mockedFetchWorkouts.mockReset();
    mockedFetchWorkouts.mockResolvedValue([]);
    global.fetch = jest.fn();
    setBrowserLocation();
  });

  it('renders the login screen first and starts the Google flow', async () => {
    render(<App />);

    expect(screen.getByText('Gym Sign-up')).toBeTruthy();
    expect(screen.getByText('Sign Up')).toBeTruthy();
    expect(screen.getByText('Continue with Google')).toBeTruthy();

    fireEvent.click(screen.getByTestId('google-sign-in-button'));

    await waitFor(() => {
      expect(mockedOpenUrl).toHaveBeenCalledWith(
        'http://localhost:3000/auth/google?redirectUri=http%3A%2F%2Flocalhost',
      );
    });
  });

  it('hydrates the authenticated user from the callback token', async () => {
    const replaceState = jest.fn();
    setBrowserLocation('#token=token-123');
    Object.defineProperty(window, 'history', {
      configurable: true,
      value: {
        replaceState,
      },
    });

    (global.fetch as jest.Mock).mockResolvedValue({
      json: async () => ({
        user: {
          email: 'trainer@adlerclub.tech',
          id: 'user-1',
          name: 'Trainer',
          role: 'Trainer',
        },
      }),
      ok: true,
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Workout')).toBeTruthy();
    });

    expect(replaceState).toHaveBeenCalledWith({}, expect.any(String), '/');
    expect(global.fetch).toHaveBeenCalledWith('http://localhost:3000/auth/me', {
      headers: {
        Authorization: 'Bearer token-123',
      },
      method: 'GET',
    });
  });

  it('shows an error when callback token validation fails', async () => {
    setBrowserLocation('#token=token-123');

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
    });

    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText((content) => content.includes('Google sign-in could not be completed.')),
      ).toBeTruthy();
    });
  });

  it('keeps the workout-management shell visible after auth hydration', async () => {
    setBrowserLocation('#token=token-123');

    (global.fetch as jest.Mock).mockResolvedValue({
      json: async () => ({
        user: {
          email: 'trainer@adlerclub.tech',
          id: 'user-1',
          name: 'Trainer',
          role: 'Trainer',
        },
      }),
      ok: true,
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Custom Workout Plans')).toBeTruthy();
    });
  });

  it('hydrates an existing stored session on app load', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      json: async () => ({
        user: {
          email: 'trainer@adlerclub.tech',
          id: 'user-1',
          name: 'Trainer',
          role: 'Trainer',
        },
      }),
      ok: true,
    });

    window.localStorage.setItem(
      'gym-workout-management-auth-session',
      JSON.stringify({
        token: 'persisted-token',
        user: {
          email: 'trainer@adlerclub.tech',
          id: 'user-1',
          name: 'Trainer',
          role: 'Trainer',
        },
      }),
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Custom Workout Plans')).toBeTruthy();
    });

    expect(global.fetch).toHaveBeenCalledWith('http://localhost:3000/auth/me', {
      headers: {
        Authorization: 'Bearer persisted-token',
      },
      method: 'GET',
    });
  });

  it('clears an invalid stored session and returns to login', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
    });

    window.localStorage.setItem(
      'gym-workout-management-auth-session',
      JSON.stringify({
        token: 'persisted-token',
        user: {
          email: 'trainer@adlerclub.tech',
          id: 'user-1',
          name: 'Trainer',
          role: 'Trainer',
        },
      }),
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Sign Up')).toBeTruthy();
    });

    await waitFor(() => {
      expect(window.localStorage.getItem('gym-workout-management-auth-session')).toBeNull();
    });
    expect(
      screen.queryByText((content) => content.includes('Google sign-in could not be completed.')),
    ).toBeNull();
  });
});
