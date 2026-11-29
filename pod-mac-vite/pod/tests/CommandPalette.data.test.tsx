import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CommandPalette } from '../components/apps/CommandPalette';

describe('CommandPalette Data Sources', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('includes all apps in search', () => {
    render(<CommandPalette isOpen={true} onClose={vi.fn()} />);

    // Apps should be present
    expect(screen.getByText('About Me')).toBeInTheDocument();
    expect(screen.getByText('AI Assistant')).toBeInTheDocument();
    expect(screen.getByText('Mail')).toBeInTheDocument();
    expect(screen.getByText('Terminal')).toBeInTheDocument();
    expect(screen.getByText('Resume')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('Dino Run')).toBeInTheDocument();
    expect(screen.getByText('Pong vs AI')).toBeInTheDocument();
  });

  it('includes resume sections in search', () => {
    render(<CommandPalette isOpen={true} onClose={vi.fn()} />);

    // Resume sections should be present
    expect(screen.getByText('Professional Summary')).toBeInTheDocument();
    expect(screen.getByText('Technical Skills')).toBeInTheDocument();
    expect(screen.getByText('Professional Experience')).toBeInTheDocument();
    expect(screen.getByText('Selected Projects')).toBeInTheDocument();
    expect(screen.getByText('Education')).toBeInTheDocument();
    expect(screen.getByText('Additional Information')).toBeInTheDocument();
  });

  it('includes projects in search', () => {
    render(<CommandPalette isOpen={true} onClose={vi.fn()} />);

    // Projects from PROJECTS constant should be present
    expect(screen.getByText('Fintech Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Travel App UI')).toBeInTheDocument();
    expect(screen.getByText('Bean Identity')).toBeInTheDocument();
    expect(screen.getByText('SaaS Landing')).toBeInTheDocument();
    expect(screen.getByText('3D Experiments')).toBeInTheDocument();
  });

  it('includes settings in search', () => {
    render(<CommandPalette isOpen={true} onClose={vi.fn()} />);

    // Settings should be present
    expect(screen.getByText('Change Wallpaper')).toBeInTheDocument();
    expect(screen.getByText('Accent Color')).toBeInTheDocument();
    expect(screen.getByText('Wi-Fi')).toBeInTheDocument();
    expect(screen.getByText('Bluetooth')).toBeInTheDocument();
  });

  it('filters by category when searching', () => {
    render(<CommandPalette isOpen={true} onClose={vi.fn()} />);

    const input = screen.getByPlaceholderText(/search/i);
    
    act(() => {
      fireEvent.change(input, { target: { value: 'fintech' } });
    });

    // Should show fintech-related items
    expect(screen.getByText('Fintech Dashboard')).toBeInTheDocument();
  });

  it('filters resume sections when searching', () => {
    render(<CommandPalette isOpen={true} onClose={vi.fn()} />);

    const input = screen.getByPlaceholderText(/search/i);
    
    act(() => {
      fireEvent.change(input, { target: { value: 'project' } });
    });

    // Should show project-related resume sections
    expect(screen.getByText('Selected Projects')).toBeInTheDocument();
  });

  it('filters by resume when searching', () => {
    render(<CommandPalette isOpen={true} onClose={vi.fn()} />);

    const input = screen.getByPlaceholderText(/search/i);
    
    act(() => {
      fireEvent.change(input, { target: { value: 'skill' } });
    });

    // Should show technical skills
    expect(screen.getByText('Technical Skills')).toBeInTheDocument();
  });
});