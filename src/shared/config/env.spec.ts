describe('env', () => {
  it('throws when the API base URL is missing', () => {
    const previousValue = process.env.EXPO_PUBLIC_API_BASE_URL;

    delete process.env.EXPO_PUBLIC_API_BASE_URL;
    jest.resetModules();

    expect(() => {
      jest.isolateModules(() => {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        require('./env');
      });
    }).toThrow('EXPO_PUBLIC_API_BASE_URL is required.');

    process.env.EXPO_PUBLIC_API_BASE_URL = previousValue;
  });
});
