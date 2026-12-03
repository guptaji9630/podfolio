import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Dock } from '../components/Dock';
import type { AppWindow, AppId } from '../src/types';

describe('Dock accessibility', () => {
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
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 390,
    });
  });

  it('dock has role=toolbar and aria-label', () => {
    render(<Dock {...mockProps} />);

    const dock = screen.getByRole('toolbar', { name: 'Application dock' });
    expect(dock).toBeInTheDocument();
  });

  it('each dock button has aria-label and role=button', () => {
    render(<Dock {...mockProps} />);

    expect(screen.getByRole('button', { name: 'About Me' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'AI Assistant' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mail' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Terminal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
  });

  it('active button has aria-pressed=true', () => {
    render(<Dock {...mockProps} />);

    const activeButton = screen.getByRole('button', { name: 'About Me' });
    expect(activeButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('inactive buttons have aria-pressed=false', () => {
    render(<Dock {...mockProps} />);

    const chatButton = screen.getByRole('button', { name: 'AI Assistant' });
    expect(chatButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('buttons have tabIndex=0 on mobile for keyboard navigation', () => {
    render(<Dock {...mockProps} />);

    const buttons = screen.getAllByRole('button');
    buttons.forEach(button => {
      expect(button).toHaveAttribute('tabIndex', '0');
    });
  });
});