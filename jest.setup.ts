process.env.EXPO_PUBLIC_API_BASE_URL = 'http://localhost:3000';

class ResizeObserverMock {
  disconnect() {}

  observe() {}

  unobserve() {}
}

global.ResizeObserver = ResizeObserverMock;
