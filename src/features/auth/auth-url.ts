export function buildGoogleAuthUrl(apiBaseUrl: string, redirectUri: string) {
  return `${apiBaseUrl.replace(/\/+$/, '')}/auth/google?redirectUri=${encodeURIComponent(redirectUri)}`;
}

export function extractTokenFromLocation(locationLike?: { hash?: string }) {
  if (!locationLike?.hash) {
    return null;
  }

  return extractTokenFromHash(locationLike.hash);
}

export function extractTokenFromHash(hash: string) {
  const value = hash.startsWith('#') ? hash.slice(1) : hash;
  const params = new URLSearchParams(value);
  const token = params.get('token');

  return token && token.length > 0 ? token : null;
}

export function getWebRedirectUri(locationLike?: { origin?: string }) {
  if (!locationLike?.origin) {
    throw new Error('A web redirect origin is required.');
  }

  return locationLike.origin;
}
