import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Ignore unhandled rejections from motion animations in test environment
const originalUnhandledRejection = process.emit;
process.emit = function (event: string, ...args: any[]) {
  if (event === 'unhandledRejection') {
    const error = args[0];
    if (error instanceof Error && error.name === 'AbortError' && error.message === 'The animation was canceled.') {
      return false; // Suppress the event
    }
  }
  return originalUnhandledRejection.apply(this, [event, ...args]);
};

// Mock matchMedia for responsive tests
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock scrollTo
window.scrollTo = vi.fn();

// Mock crypto.randomUUID
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: () => 'test-uuid-' + Math.random().toString(36).substr(2, 9),
  },
});