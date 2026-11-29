import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Resume } from '../components/apps/Resume';

describe('Resume Share Button', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 390, // Mobile
    });
  });

  it('share button exists in header', () => {
    render(<Resume />);

    // Share button should be in the header
    const shareButton = screen.getByRole('button', { name: /share/i });
    expect(shareButton).toBeInTheDocument();
  });

  it('share button uses Web Share API on mobile', async () => {
    const mockShare = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', {
      writable: true,
      configurable: true,
      value: mockShare,
    });

    render(<Resume />);

    const shareButton = screen.getByRole('button', { name: /share/i });
    act(() => {
      fireEvent.click(shareButton);
    });

    expect(mockShare).toHaveBeenCalledWith({
      title: 'Abhishek Gupta - QA Automation Engineer',
      url: window.location.href,
    });
  });

  it('share button falls back to clipboard on desktop', async () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1440,
    });

    const mockWriteText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      writable: true,
      configurable: true,
      value: { writeText: mockWriteText },
    });
    // Remove share API
    delete (navigator as any).share;

    render(<Resume />);

    const shareButton = screen.getByRole('button', { name: /share/i });
    act(() => {
      fireEvent.click(shareButton);
    });

    expect(mockWriteText).toHaveBeenCalledWith(window.location.href);
  });
});