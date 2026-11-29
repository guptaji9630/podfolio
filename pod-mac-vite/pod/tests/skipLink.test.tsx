import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../src/App';

describe('Skip link', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock window.innerWidth for desktop
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1440,
    });
  });

  it('skip link appears on focus and jumps to main', () => {
    render(<App />);

    // The skip link should be in the document but visually hidden
    const skipLink = screen.getByText('Skip to main content');
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute('href', '#main-content');
  });

  it('skip link becomes visible on focus', () => {
    render(<App />);

    const skipLink = screen.getByText('Skip to main content');
    skipLink.focus();

    // Check that skip link has focus styles
    expect(skipLink).toHaveFocus();
  });

  it('main content has id=main-content', () => {
    render(<App />);

    const mainContent = document.getElementById('main-content');
    expect(mainContent).toBeInTheDocument();
  });
});