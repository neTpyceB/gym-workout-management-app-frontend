import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Linking } from 'react-native';

import { fetchCurrentUser } from './src/features/auth/auth-api';
import {
  getWebRedirectUri,
  extractTokenFromLocation,
  buildGoogleAuthUrl,
} from './src/features/auth/auth-url';
import { HomeScreen } from './src/features/home/HomeScreen';
import { LoginScreen } from './src/features/auth/LoginScreen';
import { env } from './src/shared/config/env';
import { useAuthStore } from './src/features/auth/auth-store';

type RootStackParamList = {
  Login: undefined;
  Home: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const appQueryClient = new QueryClient({
  defaultOptions: {
    mutations: {
      retry: false,
    },
    queries: {
      retry: false,
    },
  },
});

function AppShell() {
  const {
    clearSession,
    hydrateSession,
    pendingToken,
    setPendingToken,
    setSession,
    token,
    user,
  } = useAuthStore((state) => state);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  useEffect(() => {
    const tokenFromHash = extractTokenFromLocation(globalThis.location);
    if (!tokenFromHash) {
      return;
    }

    setPendingToken(tokenFromHash);
    window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
  }, [setPendingToken]);

  const sessionToken = pendingToken ?? token;
  const sessionQuery = useQuery({
    queryKey: ['auth', 'me', sessionToken],
    enabled: Boolean(sessionToken),
    queryFn: () => fetchCurrentUser(sessionToken!),
  });

  useEffect(() => {
    if (sessionQuery.status === 'success' && sessionToken) {
      setSession({
        token: sessionToken,
        user: sessionQuery.data,
      });
      setErrorMessage(null);
    }
  }, [sessionQuery.data, sessionQuery.status, sessionToken, setSession]);

  useEffect(() => {
    if (sessionQuery.status !== 'error') {
      return;
    }

    clearSession();
    setErrorMessage(
      pendingToken ? 'Google sign-in could not be completed.' : null,
    );
  }, [clearSession, pendingToken, sessionQuery.status]);

  const isSubmitting = sessionQuery.isFetching && Boolean(pendingToken);

  const handleGooglePress = async () => {
    setErrorMessage(null);

    const redirectUri = getWebRedirectUri(globalThis.location);
    await Linking.openURL(buildGoogleAuthUrl(env.apiBaseUrl, redirectUri));
  };
  const isAuthenticated =
    Boolean(token && user) && sessionQuery.status !== 'pending';

  return (
    <>
      <StatusBar style="dark" />
      <NavigationContainer>
        <Stack.Navigator
          key={isAuthenticated ? 'authenticated' : 'guest'}
          screenOptions={{ headerShown: false }}
        >
          {isAuthenticated ? (
            <Stack.Screen name="Home">{() => <HomeScreen />}</Stack.Screen>
          ) : (
            <Stack.Screen name="Login">
              {() => (
                <LoginScreen
                  errorMessage={errorMessage}
                  isSubmitting={isSubmitting}
                  onGooglePress={handleGooglePress}
                />
              )}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={appQueryClient}>
      <AppShell />
    </QueryClientProvider>
  );
}
