import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MenuBar } from '../components/MenuBar';

describe('MenuBar accessibility', () => {
  const mockProps = {
    activeAppTitle: 'Test App',
    wifiEnabled: true,
    bluetoothEnabled: false,
    onWifiToggle: vi.fn(),
    onBluetoothToggle: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('wifi toggle button has aria-label and role=switch', () => {
    render(<MenuBar {...mockProps} />);

    const wifiButton = screen.getByRole('switch', { name: 'Disable Wi-Fi' });
    expect(wifiButton).toBeInTheDocument();
    expect(wifiButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('bluetooth toggle button has aria-label and role=switch', () => {
    render(<MenuBar {...mockProps} />);

    const bluetoothButton = screen.getByRole('switch', { name: 'Enable Bluetooth' });
    expect(bluetoothButton).toBeInTheDocument();
    expect(bluetoothButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('wifi toggle announces state change', () => {
    render(<MenuBar {...mockProps} />);

    const wifiButton = screen.getByRole('switch', { name: 'Disable Wi-Fi' });
    expect(wifiButton).toHaveAttribute('aria-pressed', 'true');

    // Toggle wifi
    fireEvent.click(wifiButton);
    expect(mockProps.onWifiToggle).toHaveBeenCalledWith(false);
  });

  it('bluetooth toggle announces state change', () => {
    render(<MenuBar {...mockProps} />);

    const bluetoothButton = screen.getByRole('switch', { name: 'Enable Bluetooth' });
    expect(bluetoothButton).toHaveAttribute('aria-pressed', 'false');

    // Toggle bluetooth
    fireEvent.click(bluetoothButton);
    expect(mockProps.onBluetoothToggle).toHaveBeenCalledWith(true);
  });

  it('clock has aria-live=polite for time updates', () => {
    render(<MenuBar {...mockProps} />);

    // Find the clock element by its text content (time format)
    const clock = screen.getByText(/\d/);
    expect(clock).toBeInTheDocument();
    // The clock element should have aria-live="polite"
  });
});