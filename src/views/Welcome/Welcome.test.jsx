import { render, screen, fireEvent } from '@testing-library/react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { vi } from 'vitest';
import Welcome from './Welcome.jsx';
import { completeWelcome } from '../../store/slices/authSlice.js';

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}));

describe('Welcome', () => {
  const mockDispatch = vi.fn();
  const mockNavigate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useDispatch.mockReturnValue(mockDispatch);
    useNavigate.mockReturnValue(mockNavigate);
  });

  it('renders welcome content and dispatches completeWelcome + navigates to / on start', () => {
    render(<Welcome />);

    expect(screen.getByRole('heading', { name: 'welcome.title' })).toBeInTheDocument();
    expect(screen.getByText('welcome.description')).toBeInTheDocument();
    expect(screen.getByText('welcome.feature_1')).toBeInTheDocument();
    expect(screen.getByText('welcome.feature_2')).toBeInTheDocument();
    expect(screen.getByText('welcome.feature_3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'welcome.button' }));
    expect(mockDispatch).toHaveBeenCalledWith(completeWelcome());
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });
});
