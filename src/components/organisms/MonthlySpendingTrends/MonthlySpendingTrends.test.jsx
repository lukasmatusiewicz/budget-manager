import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi } from 'vitest';
import MonthlySpendingTrends from './MonthlySpendingTrends.jsx';
import {
  selectMonthlyHistory,
  selectTransactionPreferences,
} from '../../../store/slices/transactionSlice.js';

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  BarChart: ({ data, children }) => (
    <div data-testid="bar-chart" data-count={data.length}>
      {children}
    </div>
  ),
  Bar: ({ dataKey, name }) => <div data-testid={`bar-${dataKey}`}>{name}</div>,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
}));

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

describe('MonthlySpendingTrends', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders heading and empty chart when no monthly history exists', () => {
    useSelector.mockImplementation((selector) => {
      if (selector === selectMonthlyHistory) return [];
      if (selector === selectTransactionPreferences) return { currency: 'USD' };
      return undefined;
    });

    render(<MonthlySpendingTrends />);
    expect(screen.getByText('reports.monthly_trends')).toBeInTheDocument();
    expect(screen.getByTestId('bar-chart')).toHaveAttribute('data-count', '0');
  });

  it('renders expenses bar chart when monthly history is provided', () => {
    useSelector.mockImplementation((selector) => {
      if (selector === selectMonthlyHistory) {
        return [{ month: '2026-03', income: 2500, expenses: 900 }];
      }
      if (selector === selectTransactionPreferences) return { currency: 'USD' };
      return undefined;
    });

    render(<MonthlySpendingTrends />);
    expect(screen.getByTestId('bar-chart')).toHaveAttribute('data-count', '1');
    expect(screen.getByTestId('bar-expenses')).toHaveTextContent('common.expenses');
  });
});
