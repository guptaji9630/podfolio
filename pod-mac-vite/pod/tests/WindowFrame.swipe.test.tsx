import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WindowFrame } from '../components/WindowFrame';

describe('WindowFrame touch gestures', () => {
  const mockApp = {
    id: 'test',
    title: 'Test',
    isOpen: true,
    isMinimized: false,
    zIndex: 1,
  };

  const mockProps = {
    app: mockApp,
    onFocus: vi.fn(),
    onClose: vi.fn(),
    onMinimize: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Mock window.innerWidth for mobile
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 390,
    });
  });

  function getTitleBar() {
    // Find the title text and get its parent title bar container
    const titleText = screen.getByText('Test');
    return titleText.closest('div[class*="bg-[#2c2c2e]"]') || titleText.parentElement!;
  }

  it('swipe down on title bar triggers minimize on mobile', () => {
    render(<WindowFrame {...mockProps} />);

    const titleBar = getTitleBar();

    // Simulate touch start
    fireEvent.touchStart(titleBar, {
      touches: [{ clientY: 100, clientX: 200 }],
    });

    // Simulate touch move - 80px down (exceeds 60px threshold)
    fireEvent.touchMove(titleBar, {
      touches: [{ clientY: 180, clientX: 200 }],
    });

    // Simulate touch end with changedTouches
    fireEvent.touchEnd(titleBar, {
      changedTouches: [{ clientY: 180, clientX: 200 }],
    });

    expect(mockProps.onMinimize).toHaveBeenCalled();
  });

  it('horizontal swipe does not trigger minimize', () => {
    render(<WindowFrame {...mockProps} />);

    const titleBar = getTitleBar();

    fireEvent.touchStart(titleBar, {
      touches: [{ clientY: 100, clientX: 100 }],
    });

    // Horizontal swipe - 80px right
    fireEvent.touchMove(titleBar, {
      touches: [{ clientY: 100, clientX: 180 }],
    });

    fireEvent.touchEnd(titleBar, {
      changedTouches: [{ clientY: 100, clientX: 180 }],
    });

    expect(mockProps.onMinimize).not.toHaveBeenCalled();
  });

  it('swipe up does not trigger minimize', () => {
    render(<WindowFrame {...mockProps} />);

    const titleBar = getTitleBar();

    fireEvent.touchStart(titleBar, {
      touches: [{ clientY: 180, clientX: 200 }],
    });

    // Swipe up - 80px up
    fireEvent.touchMove(titleBar, {
      touches: [{ clientY: 100, clientX: 200 }],
    });

    fireEvent.touchEnd(titleBar, {
      changedTouches: [{ clientY: 100, clientX: 200 }],
    });

    expect(mockProps.onMinimize).not.toHaveBeenCalled();
  });

  it('short vertical swipe does not trigger minimize', () => {
    render(<WindowFrame {...mockProps} />);

    const titleBar = getTitleBar();

    fireEvent.touchStart(titleBar, {
      touches: [{ clientY: 100, clientX: 200 }],
    });

    // Short swipe - 30px down (below 60px threshold)
    fireEvent.touchMove(titleBar, {
      touches: [{ clientY: 130, clientX: 200 }],
    });

    fireEvent.touchEnd(titleBar, {
      changedTouches: [{ clientY: 130, clientX: 200 }],
    });

    expect(mockProps.onMinimize).not.toHaveBeenCalled();
  });
});