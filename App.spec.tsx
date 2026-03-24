import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Linking } from 'react-native';

import App, { appQueryClient } from './App';
import { useAuthStore } from './src/features/auth/auth-store';

const mockedOpenUrl = jest.spyOn(Linking, 'openURL').mockResolvedValue();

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
    useAuthStore.getState().clearSession();
    appQueryClient.clear();
    mockedOpenUrl.mockClear();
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
      expect(screen.getByText((content) => content.includes('Authenticated'))).toBeTruthy();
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

  it('clears the session after signing out', async () => {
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
      expect(screen.getByText((content) => content.includes('Authenticated'))).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId('sign-out-button'));

    await waitFor(() => {
      expect(screen.getByText('Sign Up')).toBeTruthy();
    });
  });
});
