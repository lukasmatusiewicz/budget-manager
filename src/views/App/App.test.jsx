import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { vi } from 'vitest';
import App from './App.jsx';
import { useAuth } from '../../hooks/useAuth.js';

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

vi.mock('../../hooks/useAuth.js', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../hooks/useFirebaseSync.js', () => ({
  useFirebaseSync: vi.fn(),
}));

vi.mock('../../hooks/useUIEffects.js', () => ({
  useUIEffects: vi.fn(),
}));

vi.mock('../../components/organisms/AppHeader/AppHeader.jsx', () => ({
  default: ({ title }) => <header data-testid="app-header">{title}</header>,
}));

vi.mock('../../components/organisms/NavBar/NavBar.jsx', () => ({
  default: () => <nav data-testid="navbar" />,
}));

vi.mock('../../components/organisms/AppFooter/AppFooter.jsx', () => ({
  default: () => <footer data-testid="app-footer" />,
}));

vi.mock('../../views/Dashboard/Dashboard.jsx', () => ({
  default: ({ isFetching }) => (
    <div data-testid="dashboard-view" data-fetching={String(Boolean(isFetching))} />
  ),
}));

vi.mock('../../views/Transactions/Transactions.jsx', () => ({
  default: () => <div data-testid="transactions-view" />,
}));

vi.mock('../../views/Reports/Reports.jsx', () => ({
  default: () => <div data-testid="reports-view" />,
}));

vi.mock('../../views/Settings/Settings.jsx', () => ({
  default: () => <div data-testid="settings-view" />,
}));

vi.mock('../../views/Login/Login.jsx', () => ({
  default: () => <div data-testid="login-view" />,
}));

vi.mock('../../views/Welcome/Welcome.jsx', () => ({
  default: () => <div data-testid="welcome-view" />,
}));

vi.mock('../../views/Legal/Legal.jsx', () => ({
  default: () => <div data-testid="legal-view" />,
}));

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useSelector.mockReturnValue({ reducedMotion: false });
  });

  const renderAt = (initialEntry, authOverrides = {}) => {
    useAuth.mockReturnValue({
      isLoading: false,
      isDataFetching: false,
      isAuthenticated: false,
      hasCompletedWelcome: false,
      dataLoaded: { current: false },
      handleLogout: vi.fn(),
      ...authOverrides,
    });

    return render(
      <MemoryRouter initialEntries={[initialEntry]}>
        <App />
      </MemoryRouter>
    );
  };

  it('renders loading screen while checking initial auth state', () => {
    renderAt('/', { isLoading: true, isAuthenticated: false });
    expect(screen.getByText('common.loading')).toBeInTheDocument();
  });

  it('redirects unauthenticated users from protected and unknown routes to /login', () => {
    renderAt('/unknown-route', { isAuthenticated: false });
    expect(screen.getByTestId('login-view')).toBeInTheDocument();
    expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
  });

  it('redirects authenticated users without completed onboarding to /welcome', () => {
    renderAt('/', { isAuthenticated: true, hasCompletedWelcome: false });
    expect(screen.getByTestId('welcome-view')).toBeInTheDocument();
    expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
  });

  it('renders Dashboard and NavBar for authenticated users who completed onboarding', () => {
    renderAt('/', {
      isAuthenticated: true,
      hasCompletedWelcome: true,
      isDataFetching: true,
    });

    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(screen.getByTestId('dashboard-view')).toHaveAttribute('data-fetching', 'true');
  });

  it('redirects unknown * routes to / for authenticated onboarded users', () => {
    renderAt('/nonexistent', { isAuthenticated: true, hasCompletedWelcome: true });
    expect(screen.getByTestId('dashboard-view')).toBeInTheDocument();
  });

  it('allows unauthenticated access to /legal', () => {
    renderAt('/legal', { isAuthenticated: false });
    expect(screen.getByTestId('legal-view')).toBeInTheDocument();
  });
});
