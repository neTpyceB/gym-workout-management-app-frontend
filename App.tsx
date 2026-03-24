import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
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
    pendingToken,
    setPendingToken,
    setSession,
    token,
    user,
  } = useAuthStore((state) => state);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const tokenFromHash = extractTokenFromLocation(globalThis.location);
    if (!tokenFromHash) {
      return;
    }

    setPendingToken(tokenFromHash);
    window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
  }, [setPendingToken]);

  const sessionQuery = useQuery({
    queryKey: ['auth', 'me', pendingToken],
    enabled: Boolean(pendingToken) && !user,
    queryFn: () => fetchCurrentUser(pendingToken!),
  });

  useEffect(() => {
    if (sessionQuery.status === 'success' && pendingToken) {
      setSession({
        token: pendingToken,
        user: sessionQuery.data,
      });
      setErrorMessage(null);
    }
  }, [pendingToken, sessionQuery.data, sessionQuery.status, setSession]);

  useEffect(() => {
    if (sessionQuery.status !== 'error') {
      return;
    }

    clearSession();
    setErrorMessage('Google sign-in could not be completed.');
  }, [clearSession, sessionQuery.status]);

  const isSubmitting = sessionQuery.isFetching;

  const handleGooglePress = async () => {
    setErrorMessage(null);

    const redirectUri = getWebRedirectUri(globalThis.location);
    await Linking.openURL(buildGoogleAuthUrl(env.apiBaseUrl, redirectUri));
  };

  const handleSignOut = () => {
    clearSession();
    setErrorMessage(null);
  };

  const initialRouteName = useMemo(() => (token && user ? 'Home' : 'Login'), [token, user]);

  return (
    <>
      <StatusBar style="dark" />
      <NavigationContainer>
        <Stack.Navigator initialRouteName={initialRouteName} screenOptions={{ headerShown: false }}>
          {token && user ? (
            <Stack.Screen name="Home">
              {() => <HomeScreen onSignOut={handleSignOut} user={user} />}
            </Stack.Screen>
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
