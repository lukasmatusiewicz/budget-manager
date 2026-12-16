import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import Login from './Login.jsx';

vi.mock('../../components/organisms/LoginForm/LoginForm.jsx', () => ({
  default: ({ onToggleMode }) => (
    <div>
      <button type="button" onClick={() => onToggleMode(true)}>
        Switch to Register
      </button>
      <button type="button" onClick={() => onToggleMode(false)}>
        Switch to Login
      </button>
    </div>
  ),
}));

describe('Login', () => {
  it('renders localized login title by default and toggles to create_account', () => {
    render(<Login />);

    expect(screen.getByRole('heading', { name: 'auth.login_title' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Switch to Register' }));
    expect(screen.getByRole('heading', { name: 'auth.create_account' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Switch to Login' }));
    expect(screen.getByRole('heading', { name: 'auth.login_title' })).toBeInTheDocument();
  });
});
