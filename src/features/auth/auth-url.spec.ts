import {
  buildGoogleAuthUrl,
  extractTokenFromHash,
  extractTokenFromLocation,
  getWebRedirectUri,
} from './auth-url';

describe('auth-url', () => {
  it('builds the backend Google auth URL', () => {
    expect(buildGoogleAuthUrl('http://localhost:3000/', 'http://localhost:8081')).toBe(
      'http://localhost:3000/auth/google?redirectUri=http%3A%2F%2Flocalhost%3A8081',
    );
  });

  it('extracts the token from the hash fragment', () => {
    expect(extractTokenFromHash('#token=jwt-value')).toBe('jwt-value');
    expect(extractTokenFromHash('token=jwt-value')).toBe('jwt-value');
    expect(extractTokenFromHash('#missing=value')).toBeNull();
    expect(extractTokenFromLocation({ hash: '#token=jwt-value' })).toBe('jwt-value');
    expect(extractTokenFromLocation()).toBeNull();
  });

  it('returns the current web origin and rejects missing origins', () => {
    expect(getWebRedirectUri({ origin: 'http://localhost:8081' })).toBe('http://localhost:8081');
    expect(() => getWebRedirectUri()).toThrow('A web redirect origin is required.');
  });
});
