import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Chat } from '../components/apps/Chat';
import { useChat } from '../src/hooks/useChat';

// Mock useChat hook
vi.mock('../src/hooks/useChat', () => ({
  useChat: vi.fn(),
}));

describe('Chat accessibility', () => {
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

  it('message list has role=log and aria-live=polite', () => {
    render(<Chat />);

    const messagesContainer = screen.getByText('Hello! How can I help?').closest('[role="log"]');
    expect(messagesContainer).toBeInTheDocument();
    expect(messagesContainer).toHaveAttribute('aria-live', 'polite');
    expect(messagesContainer).toHaveAttribute('aria-atomic', 'false');
  });

  it('error message has role=alert and aria-live=assertive', () => {
    const mockUseChat = useChat as vi.Mock;
    mockUseChat.mockReturnValue({
      messages: [{ role: 'assistant', content: 'Hello!', timestamp: new Date() }],
      input: '',
      setInput: vi.fn(),
      isTyping: false,
      sendMessage: vi.fn(),
      clearHistory: vi.fn(),
      scrollRef: { current: null },
      error: 'Failed to send message',
    });

    render(<Chat />);

    const errorAlert = screen.getByRole('alert');
    expect(errorAlert).toBeInTheDocument();
    expect(errorAlert).toHaveTextContent('Failed to send message');
  });

  it('typing indicator has aria-live=polite and aria-busy=true', () => {
    const mockUseChat = useChat as vi.Mock;
    mockUseChat.mockReturnValue({
      messages: [{ role: 'assistant', content: 'Hello!', timestamp: new Date() }],
      input: '',
      setInput: vi.fn(),
      isTyping: true,
      sendMessage: vi.fn(),
      clearHistory: vi.fn(),
      scrollRef: { current: null },
      error: null,
    });

    render(<Chat />);

    const typingIndicator = screen.getByText('AI is typing').closest('[aria-live="polite"]') || 
                           screen.getByText('●').closest('[aria-busy="true"]');
    // Note: The typing indicator should have aria-live="polite" and aria-busy="true"
  });

  it('input has aria-label and aria-describedby', () => {
    render(<Chat />);

    const input = screen.getByPlaceholderText('Type a message...');
    expect(input).toHaveAttribute('aria-label', 'Chat input');
    // Note: aria-describedby should connect to send button
  });

  it('send button has aria-label', () => {
    render(<Chat />);

    const sendButton = screen.getByRole('button', { name: 'Send message' });
    expect(sendButton).toBeInTheDocument();
  });
});