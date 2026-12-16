import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi } from 'vitest';
import IncomeVsExpense from './IncomeVsExpense.jsx';
import {
  selectMonthlyHistory,
  selectTransactionPreferences,
} from '../../../store/slices/transactionSlice.js';

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div data-testid="responsive-container">{children}</div>,
  LineChart: ({ data, children }) => (
    <div data-testid="line-chart" data-count={data.length}>
      {children}
    </div>
  ),
  Line: ({ name, dataKey }) => <div data-testid={`line-${dataKey}`}>{name}</div>,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
  Legend: () => <div />,
}));

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

describe('IncomeVsExpense', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders heading and empty chart when history is empty', () => {
    useSelector.mockImplementation((selector) => {
      if (selector === selectMonthlyHistory) return [];
      if (selector === selectTransactionPreferences) return { currency: 'USD' };
      return undefined;
    });

    render(<IncomeVsExpense />);
    expect(screen.getByText('reports.income_vs_expense')).toBeInTheDocument();
    expect(screen.getByTestId('line-chart')).toHaveAttribute('data-count', '0');
  });

  it('passes monthly history data and renders income and expense lines', () => {
    const history = [
      { month: '2026-01', income: 3000, expenses: 1200 },
      { month: '2026-02', income: 3200, expenses: 1500 },
    ];
    useSelector.mockImplementation((selector) => {
      if (selector === selectMonthlyHistory) return history;
      if (selector === selectTransactionPreferences) return { currency: 'EUR' };
      return undefined;
    });

    render(<IncomeVsExpense />);
    expect(screen.getByTestId('line-chart')).toHaveAttribute('data-count', '2');
    expect(screen.getByTestId('line-income')).toHaveTextContent('common.income');
    expect(screen.getByTestId('line-expenses')).toHaveTextContent('common.expenses');
  });
});
