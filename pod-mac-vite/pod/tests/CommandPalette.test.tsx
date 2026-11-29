import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CommandPalette } from '../components/apps/CommandPalette';

describe('CommandPalette', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders when open', () => {
    render(<CommandPalette isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/search/i)).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(<CommandPalette isOpen={false} onClose={vi.fn()} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('calls onClose when Escape is pressed', () => {
    const onClose = vi.fn();
    render(<CommandPalette isOpen={true} onClose={onClose} />);

    const dialog = screen.getByRole('dialog');
    act(() => {
      fireEvent.keyDown(dialog, { key: 'Escape' });
    });

    expect(onClose).toHaveBeenCalled();
  });

  it('filters items based on search query', () => {
    render(<CommandPalette isOpen={true} onClose={vi.fn()} />);

    const input = screen.getByPlaceholderText(/search/i);
    
    act(() => {
      fireEvent.change(input, { target: { value: 'about' } });
    });

    expect(screen.getByText('About Me')).toBeInTheDocument();
    expect(screen.queryByText('Chat')).not.toBeInTheDocument();
  });

  it('navigates with ArrowUp/ArrowDown', () => {
    render(<CommandPalette isOpen={true} onClose={vi.fn()} />);

    const input = screen.getByPlaceholderText(/search/i);
    input.focus();

    // Initially first item should be selected - find by text content
    const firstItem = screen.getByText('About Me').closest('[role="option"]');
    expect(firstItem).toHaveAttribute('data-selected', 'true');

    act(() => {
      fireEvent.keyDown(input, { key: 'ArrowDown' });
    });

    // Second item should be selected
    const secondItem = screen.getByText('AI Assistant').closest('[role="option"]');
    expect(secondItem).toHaveAttribute('data-selected', 'true');
  });

  it('activates item on Enter', () => {
    const onSelect = vi.fn();
    render(<CommandPalette isOpen={true} onClose={vi.fn()} onSelect={onSelect} />);

    const input = screen.getByPlaceholderText(/search/i);
    input.focus();

    act(() => {
      fireEvent.keyDown(input, { key: 'Enter' });
    });

    expect(onSelect).toHaveBeenCalledWith('about');
  });
});