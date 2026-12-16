import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi } from 'vitest';
import Dashboard from './Dashboard.jsx';
import {
  selectTransactions,
  selectTotals,
  selectBalance,
  selectTransactionPreferences,
} from '../../store/slices/transactionSlice.js';

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

vi.mock('../../utils/formatters.js', () => ({
  formatCurrency: (amount, currency) => `${currency}:${amount}`,
}));

vi.mock('../../components/organisms/DashboardSkeleton/DashboardSkeleton.jsx', () => ({
  default: () => <div data-testid="dashboard-skeleton" />,
}));

vi.mock('../../components/organisms/BudgetWarnings/BudgetWarnings.jsx', () => ({
  default: () => <div data-testid="budget-warnings" />,
}));

vi.mock('../../components/organisms/SummaryGrid/SummaryGrid.jsx', () => ({
  default: ({ balance, income, expenses }) => (
    <div data-testid="summary-grid">
      <span>{balance}</span>
      <span>{income}</span>
      <span>{expenses}</span>
    </div>
  ),
}));

vi.mock('../../components/organisms/RecentActivity/RecentActivity.jsx', () => ({
  default: ({ transactions }) => (
    <div data-testid="recent-activity" data-count={transactions.length} />
  ),
}));

describe('Dashboard', () => {
  const sampleTransactions = Array.from({ length: 7 }, (_, idx) => ({
    id: idx + 1,
    description: `Tx ${idx + 1}`,
    amount: 10 * (idx + 1),
    type: 'expense',
  }));

  beforeEach(() => {
    vi.clearAllMocks();
    useSelector.mockImplementation((selector) => {
      if (selector === selectTransactions) return sampleTransactions;
      if (selector === selectTotals) return { income: 1200, expenses: 450 };
      if (selector === selectBalance) return 750;
      if (selector === selectTransactionPreferences) return { currency: 'EUR' };
      return undefined;
    });
  });

  it('renders DashboardSkeleton while isFetching is true', () => {
    render(<Dashboard isFetching />);
    expect(screen.getByTestId('dashboard-skeleton')).toBeInTheDocument();
    expect(screen.queryByTestId('summary-grid')).not.toBeInTheDocument();
  });

  it('renders BudgetWarnings, formatted SummaryGrid, and at most 5 recent transactions', () => {
    render(<Dashboard isFetching={false} />);

    expect(screen.getByTestId('budget-warnings')).toBeInTheDocument();
    expect(screen.getByText('EUR:750')).toBeInTheDocument();
    expect(screen.getByText('EUR:1200')).toBeInTheDocument();
    expect(screen.getByText('EUR:450')).toBeInTheDocument();
    expect(screen.getByTestId('recent-activity')).toHaveAttribute('data-count', '5');
  });
});
