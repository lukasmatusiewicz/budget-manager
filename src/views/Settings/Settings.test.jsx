import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Settings from './Settings.jsx';

vi.mock('../../components/organisms/ProfileSettings/ProfileSettings.jsx', () => ({
  default: () => <div data-testid="profile-settings" />,
}));

vi.mock('../../components/organisms/ThemeSettings/ThemeSettings.jsx', () => ({
  default: () => <div data-testid="theme-settings" />,
}));

vi.mock('../../components/organisms/LanguageSettings/LanguageSettings.jsx', () => ({
  default: () => <div data-testid="language-settings" />,
}));

vi.mock('../../components/organisms/TransactionPreferences/TransactionPreferences.jsx', () => ({
  default: () => <div data-testid="transaction-preferences" />,
}));

vi.mock('../../components/organisms/BudgetLimits/BudgetLimits.jsx', () => ({
  default: () => <div data-testid="budget-limits" />,
}));

vi.mock('../../components/organisms/RecurringSettings/RecurringSettings.jsx', () => ({
  default: () => <div data-testid="recurring-settings" />,
}));

vi.mock('../../components/organisms/AccessibilitySettings/AccessibilitySettings.jsx', () => ({
  default: () => <div data-testid="accessibility-settings" />,
}));

vi.mock('../../components/organisms/DangerZone/DangerZone.jsx', () => ({
  default: () => <div data-testid="danger-zone" />,
}));

describe('Settings', () => {
  it('renders settings heading and all 8 settings sections', () => {
    render(<Settings />);

    expect(screen.getByRole('heading', { name: 'settings.title' })).toBeInTheDocument();
    expect(screen.getByTestId('profile-settings')).toBeInTheDocument();
    expect(screen.getByTestId('theme-settings')).toBeInTheDocument();
    expect(screen.getByTestId('language-settings')).toBeInTheDocument();
    expect(screen.getByTestId('transaction-preferences')).toBeInTheDocument();
    expect(screen.getByTestId('budget-limits')).toBeInTheDocument();
    expect(screen.getByTestId('recurring-settings')).toBeInTheDocument();
    expect(screen.getByTestId('accessibility-settings')).toBeInTheDocument();
    expect(screen.getByTestId('danger-zone')).toBeInTheDocument();
  });
});
