import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Chat } from '../components/apps/Chat';
import { useChat } from '../src/hooks/useChat';

// Mock useChat hook
vi.mock('../src/hooks/useChat', () => ({
  useChat: vi.fn(),
}));

describe('Chat pull-to-refresh', () => {
  const mockUseChat = useChat as vi.Mock;

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseChat.mockReturnValue({
      messages: [
        { role: 'assistant', content: 'Hello! How can I help?', timestamp: new Date() },
        { role: 'user', content: 'Test message', timestamp: new Date() },
      ],
      input: '',
      setInput: vi.fn(),
      isTyping: false,
      sendMessage: vi.fn(),
      clearHistory: vi.fn(),
      scrollRef: { current: null },
      error: null,
    });
  });

  it('pull down on messages list triggers retry on error', async () => {
    mockUseChat.mockReturnValue({
      messages: [
        { role: 'assistant', content: 'Hello!', timestamp: new Date() },
      ],
      input: '',
      setInput: vi.fn(),
      isTyping: false,
      sendMessage: vi.fn(),
      clearHistory: vi.fn(),
      scrollRef: { current: null },
      error: 'Failed to send message',
    });

    render(<Chat />);

    const messagesContainer = screen.getByText('Hello!').closest('div[class*="overflow-y-auto"]');

    // Simulate pull down at top of scroll
    if (messagesContainer) {
      fireEvent.touchStart(messagesContainer, {
        touches: [{ clientY: 100, clientX: 200 }],
      });

      fireEvent.touchMove(messagesContainer, {
        touches: [{ clientY: 200, clientX: 200 }], // 100px down
      });

      await act(async () => {
        fireEvent.touchEnd(messagesContainer, {
          changedTouches: [{ clientY: 200, clientX: 200 }],
        });
      });

      // Should call sendMessage to retry
      expect(mockUseChat.mock.results[0].value.sendMessage).toHaveBeenCalled();
    }
  });

  it('pull down without error does not trigger sendMessage', async () => {
    mockUseChat.mockReturnValue({
      messages: [
        { role: 'assistant', content: 'Hello!', timestamp: new Date() },
      ],
      input: '',
      setInput: vi.fn(),
      isTyping: false,
      sendMessage: vi.fn(),
      clearHistory: vi.fn(),
      scrollRef: { current: null },
      error: null,
    });

    render(<Chat />);

    const messagesContainer = screen.getByText('Hello!').closest('div[class*="overflow-y-auto"]');

    if (messagesContainer) {
      fireEvent.touchStart(messagesContainer, {
        touches: [{ clientY: 100, clientX: 200 }],
      });

      fireEvent.touchMove(messagesContainer, {
        touches: [{ clientY: 200, clientX: 200 }], // 100px down
      });

      await act(async () => {
        fireEvent.touchEnd(messagesContainer, {
          changedTouches: [{ clientY: 200, clientX: 200 }],
        });
      });

      // Should not call sendMessage when no error
      expect(mockUseChat.mock.results[0].value.sendMessage).not.toHaveBeenCalled();
    }
  });

  it('short pull does not trigger retry', async () => {
    mockUseChat.mockReturnValue({
      messages: [
        { role: 'assistant', content: 'Hello!', timestamp: new Date() },
      ],
      input: '',
      setInput: vi.fn(),
      isTyping: false,
      sendMessage: vi.fn(),
      clearHistory: vi.fn(),
      scrollRef: { current: null },
      error: 'Failed to send message',
    });

    render(<Chat />);

    const messagesContainer = screen.getByText('Hello!').closest('div[class*="overflow-y-auto"]');

    if (messagesContainer) {
      fireEvent.touchStart(messagesContainer, {
        touches: [{ clientY: 100, clientX: 200 }],
      });

      fireEvent.touchMove(messagesContainer, {
        touches: [{ clientY: 130, clientX: 200 }], // Only 30px down (below threshold)
      });

      await act(async () => {
        fireEvent.touchEnd(messagesContainer, {
          changedTouches: [{ clientY: 130, clientX: 200 }],
        });
      });

      // Should not call sendMessage for short pull
      expect(mockUseChat.mock.results[0].value.sendMessage).not.toHaveBeenCalled();
    }
  });

  it('messages container has touch scroll momentum class', () => {
    render(<Chat />);

    const messagesContainer = screen.getByText('Hello! How can I help?').closest('div[class*="overflow-y-auto"]');
    expect(messagesContainer).toHaveClass('touch-scroll-momentum');
  });
});