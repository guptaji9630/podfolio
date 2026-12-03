import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useWindowManager } from '../src/hooks/useWindowManager';
import type { AppWindow, AppId } from '../src/types';

describe('useWindowManager mobile awareness', () => {
  const initialWindows: AppWindow[] = [
    { id: 'about', title: 'About Me', isOpen: true, isMinimized: false, zIndex: 10 },
    { id: 'chat', title: 'AI Assistant', isOpen: false, isMinimized: false, zIndex: 1 },
    { id: 'mail', title: 'Mail', isOpen: false, isMinimized: false, zIndex: 1 },
    { id: 'resume', title: 'Resume', isOpen: false, isMinimized: false, zIndex: 1 },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    // Mock window.innerWidth for mobile
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 390,
    });
  });

  it('returns isMobile state on mobile', () => {
    const { result } = renderHook(() => useWindowManager(initialWindows));

    expect(result.current.isMobile).toBe(true);
  });

  it('on mobile, opening new window closes previous windows', () => {
    const { result } = renderHook(() => useWindowManager(initialWindows));

    // Initially 'about' is open
    expect(result.current.windows.find(w => w.id === 'about')?.isOpen).toBe(true);
    expect(result.current.windows.find(w => w.id === 'chat')?.isOpen).toBe(false);

    // Open chat on mobile
    act(() => {
      result.current.openApp('chat');
    });

    // On mobile, opening chat should close about
    expect(result.current.windows.find(w => w.id === 'about')?.isOpen).toBe(false);
    expect(result.current.windows.find(w => w.id === 'chat')?.isOpen).toBe(true);
    expect(result.current.activeApp).toBe('chat');
  });

  it('on desktop, opening new window does not close previous windows', () => {
    // Mock desktop width
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1440,
    });

    const { result } = renderHook(() => useWindowManager(initialWindows));

    expect(result.current.isMobile).toBe(false);

    // Initially 'about' is open
    expect(result.current.windows.find(w => w.id === 'about')?.isOpen).toBe(true);

    // Open chat on desktop
    act(() => {
      result.current.openApp('chat');
    });

    // On desktop, both should be open
    expect(result.current.windows.find(w => w.id === 'about')?.isOpen).toBe(true);
    expect(result.current.windows.find(w => w.id === 'chat')?.isOpen).toBe(true);
    expect(result.current.activeApp).toBe('chat');
  });

  it('isMobile updates on resize', () => {
    const { result } = renderHook(() => useWindowManager(initialWindows));

    expect(result.current.isMobile).toBe(true);

    // Resize to desktop
    act(() => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1440,
      });
      window.dispatchEvent(new Event('resize'));
    });

    expect(result.current.isMobile).toBe(false);
  });
});