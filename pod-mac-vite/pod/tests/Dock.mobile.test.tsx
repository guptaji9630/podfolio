import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Dock } from '../components/Dock';
import type { AppId, AppWindow } from '../src/types';

describe('Dock mobile features', () => {
  const mockWindows: AppWindow[] = [
    { id: 'about', title: 'About Me', isOpen: true, isMinimized: false, zIndex: 10 },
    { id: 'chat', title: 'AI Assistant', isOpen: false, isMinimized: false, zIndex: 1 },
    { id: 'mail', title: 'Mail', isOpen: false, isMinimized: false, zIndex: 1 },
    { id: 'terminal', title: 'Terminal', isOpen: false, isMinimized: false, zIndex: 1 },
    { id: 'resume', title: 'Resume', isOpen: false, isMinimized: false, zIndex: 1 },
    { id: 'settings', title: 'Settings', isOpen: false, isMinimized: false, zIndex: 1 },
  ];

  const mockProps = {
    openApp: vi.fn(),
    activeApp: 'about' as AppId,
    windows: mockWindows,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    // Mock window.innerWidth for mobile
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 390,
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 844,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('dock has role=toolbar and aria-label', () => {
    render(<Dock {...mockProps} />);

    const dock = screen.getByRole('toolbar', { name: 'Application dock' });
    expect(dock).toBeInTheDocument();
  });

  it('each dock button has aria-label', () => {
    render(<Dock {...mockProps} />);

    expect(screen.getByRole('button', { name: 'About Me' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'AI Assistant' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mail' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Terminal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
  });

  it('touch targets are at least 44x44px on mobile', () => {
    render(<Dock {...mockProps} />);

    const buttons = screen.getAllByRole('button');
    buttons.forEach(button => {
      expect(button).toHaveClass('min-h-[44px]');
      expect(button).toHaveClass('min-w-[44px]');
    });
  });

  it('Arrow keys navigate dock items', () => {
    render(<Dock {...mockProps} />);

    const toolbar = screen.getByRole('toolbar');
    const firstButton = screen.getByRole('button', { name: 'About Me' });
    firstButton.focus();

    // Initially first button focused
    expect(firstButton).toHaveFocus();

    // Press ArrowRight - should move to next item
    act(() => {
      fireEvent.keyDown(toolbar, { key: 'ArrowRight' });
    });
    expect(screen.getByRole('button', { name: 'AI Assistant' })).toHaveFocus();

    // Press ArrowRight again
    act(() => {
      fireEvent.keyDown(toolbar, { key: 'ArrowRight' });
    });
    expect(screen.getByRole('button', { name: 'Mail' })).toHaveFocus();

    // Press ArrowLeft - should move back
    act(() => {
      fireEvent.keyDown(toolbar, { key: 'ArrowLeft' });
    });
    expect(screen.getByRole('button', { name: 'AI Assistant' })).toHaveFocus();
  });

  it('Enter key opens focused app', () => {
    render(<Dock {...mockProps} />);

    const toolbar = screen.getByRole('toolbar');
    const firstButton = screen.getByRole('button', { name: 'About Me' });
    firstButton.focus();

    // Navigate to AI Assistant (index 1)
    act(() => {
      fireEvent.keyDown(toolbar, { key: 'ArrowRight' });
    });
    expect(screen.getByRole('button', { name: 'AI Assistant' })).toHaveFocus();

    // Press Enter to open
    act(() => {
      fireEvent.keyDown(toolbar, { key: 'Enter' });
    });

    expect(mockProps.openApp).toHaveBeenCalledWith('chat');
  });

  it('Escape key blurs focused button', () => {
    render(<Dock {...mockProps} />);

    const toolbar = screen.getByRole('toolbar');
    const chatButton = screen.getByRole('button', { name: 'AI Assistant' });
    chatButton.focus();

    expect(chatButton).toHaveFocus();

    act(() => {
      fireEvent.keyDown(toolbar, { key: 'Escape' });
    });

    expect(chatButton).not.toHaveFocus();
  });

  it('dock auto-hides on mobile after idle timeout', () => {
    render(<Dock {...mockProps} />);

    const dockContainer = screen.getByRole('toolbar');

    // Initially visible
    expect(dockContainer).not.toHaveClass('pointer-events-none');

    // Advance timers by 2.5 seconds (past 2s idle timeout)
    act(() => {
      vi.advanceTimersByTime(2500);
    });

    // Dock should be hidden (pointer-events-none when hidden)
    expect(dockContainer).toHaveClass('pointer-events-none');
  });

  it('swipe up from bottom edge reveals dock on mobile', () => {
    render(<Dock {...mockProps} />);

    const dockContainer = screen.getByRole('toolbar');

    // First hide the dock
    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(dockContainer).toHaveClass('pointer-events-none');

    // Simulate swipe up from bottom edge (touch start near bottom, move up)
    act(() => {
      fireEvent.touchStart(dockContainer, {
        touches: [{ clientY: window.innerHeight - 10, clientX: window.innerWidth / 2 }],
      });

      fireEvent.touchMove(dockContainer, {
        touches: [{ clientY: window.innerHeight - 80, clientX: window.innerWidth / 2 }],
      });

      fireEvent.touchEnd(dockContainer, {
        changedTouches: [{ clientY: window.innerHeight - 80, clientX: window.innerWidth / 2 }],
      });
    });

    // Dock should be visible again
    expect(dockContainer).not.toHaveClass('pointer-events-none');
  });
});