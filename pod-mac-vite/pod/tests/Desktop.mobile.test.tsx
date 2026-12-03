import { render, screen, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Desktop } from '../components/Desktop';
import type { AppWindow, AppId } from '../src/types';

describe('Desktop mobile window stacking', () => {
  const mockWindows: AppWindow[] = [
    { id: 'about', title: 'About Me', isOpen: true, isMinimized: false, zIndex: 10 },
    { id: 'chat', title: 'AI Assistant', isOpen: true, isMinimized: false, zIndex: 1 },
    { id: 'mail', title: 'Mail', isOpen: true, isMinimized: false, zIndex: 1 },
  ];

  const mockProps = {
    windows: mockWindows,
    activeApp: 'about' as AppId,
    onFocus: vi.fn(),
    onClose: vi.fn(),
    onMinimize: vi.fn(),
    wallpaper: '',
    setWallpaper: vi.fn(),
    wallpapers: [],
    wifiEnabled: true,
    setWifiEnabled: vi.fn(),
    bluetoothEnabled: true,
    setBluetoothEnabled: vi.fn(),
    accentColor: '#0a84ff',
    setAccentColor: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('only active window renders on mobile', async () => {
    // Mock window.innerWidth for mobile BEFORE render
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 390,
    });

    render(<Desktop {...mockProps} />);

    // Wait for mobile state to update
    await waitFor(() => {
      expect(screen.getByText('About Me')).toBeInTheDocument();
    });

    // On mobile, only the active app (about) should render
    expect(screen.queryByText('AI Assistant')).not.toBeInTheDocument();
    expect(screen.queryByText('Mail')).not.toBeInTheDocument();
  });

  it('all open windows render on desktop', async () => {
    // Mock desktop width BEFORE render
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1440,
    });

    render(<Desktop {...mockProps} />);

    // On desktop, all open windows should render (check text content, not role)
    await waitFor(() => {
      expect(screen.getByText('About Me')).toBeInTheDocument();
    });
    expect(screen.getByText('AI Assistant')).toBeInTheDocument();
    expect(screen.getByText('Mail')).toBeInTheDocument();
  });
});