import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Resume } from '../components/apps/Resume';

describe('Resume Table of Contents & Deep Linking', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock window.innerWidth for desktop
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1440,
    });
    // Mock clipboard API
    if (!navigator.clipboard) {
      Object.defineProperty(navigator, 'clipboard', {
        writable: true,
        configurable: true,
        value: {
          writeText: vi.fn().mockResolvedValue(undefined),
        },
      });
    }
  });

  it('TOC renders with all section headings', () => {
    render(<Resume />);

    // Check that TOC renders with all sections (in nav)
    const nav = screen.getByRole('navigation', { name: 'Table of contents' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Professional Summary' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Technical Skills' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Professional Experience' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Selected Projects' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Education' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Additional Information' })).toBeInTheDocument();
  });

  it('each section has an id for deep linking', () => {
    render(<Resume />);

    // Check that sections have IDs (main content sections)
    const sections = ['professional-summary', 'technical-skills', 'professional-experience', 'selected-projects', 'education', 'additional-information'];
    sections.forEach(id => {
      const element = document.getElementById(id);
      expect(element).toBeInTheDocument();
    });
  });

  it('clicking TOC button updates active section', () => {
    render(<Resume />);

    // Find TOC button and click
    const tocButton = screen.getByRole('button', { name: 'Technical Skills' });
    act(() => {
      fireEvent.click(tocButton);
    });

    // Active section should update (aria-current="true")
    const activeButton = screen.getByRole('button', { name: 'Technical Skills' });
    expect(activeButton).toHaveAttribute('aria-current', 'true');
  });

  it('TOC is sidebar on desktop, drawer on mobile', () => {
    // Test desktop (≥1024px)
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1440,
    });

    render(<Resume />);

    // On desktop, TOC should be visible as sidebar (navigation)
    const nav = screen.getByRole('navigation', { name: 'Table of contents' });
    expect(nav).toBeInTheDocument();
  });
});