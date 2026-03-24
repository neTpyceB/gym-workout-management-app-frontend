function readApiBaseUrl() {
  const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!apiBaseUrl) {
    throw new Error('EXPO_PUBLIC_API_BASE_URL is required.');
  }

  return apiBaseUrl.replace(/\/+$/, '');
}

export const env = {
  apiBaseUrl: readApiBaseUrl(),
} as const;
