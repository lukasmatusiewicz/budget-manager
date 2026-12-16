import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi } from 'vitest';
import BudgetWarnings from './BudgetWarnings.jsx';
import {
  selectBudgetLimits,
  selectMonthlyCategorySpending,
  selectTransactionPreferences,
} from '../../../store/slices/transactionSlice.js';

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

vi.mock('../../../utils/formatters.js', () => ({
  formatCurrency: (amount) => `$${amount}`,
}));

describe('BudgetWarnings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const setupSelectors = ({ limits, spending }) => {
    useSelector.mockImplementation((selector) => {
      if (selector === selectBudgetLimits) return limits;
      if (selector === selectMonthlyCategorySpending) return spending;
      if (selector === selectTransactionPreferences) return { currency: 'USD' };
      return undefined;
    });
  };

  it('returns null when no limits are configured or all spending is below 80%', () => {
    setupSelectors({
      limits: { Food: 500, Transport: 0 },
      spending: { Food: 350, Transport: 100 },
    });

    const { container } = render(<BudgetWarnings />);
    expect(container.firstChild).toBeNull();
  });

  it('renders a near-limit warning when spending is between 80% and 99%', () => {
    setupSelectors({
      limits: { Food: 200 },
      spending: { Food: 170 },
    });

    const { container } = render(<BudgetWarnings />);
    expect(container.querySelector('.warning-card.near')).toBeInTheDocument();
    expect(screen.getByText('dashboard.budget_near')).toBeInTheDocument();
    expect(screen.getByText('$170 / $200 (85%)')).toBeInTheDocument();
  });

  it('renders an exceeded warning when spending reaches or exceeds 100%', () => {
    setupSelectors({
      limits: { Shopping: 100 },
      spending: { Shopping: 125 },
    });

    const { container } = render(<BudgetWarnings />);
    expect(container.querySelector('.warning-card.exceeded')).toBeInTheDocument();
    expect(screen.getByText('dashboard.budget_exceeded')).toBeInTheDocument();
    expect(screen.getByText('$125 / $100 (125%)')).toBeInTheDocument();
  });
});
