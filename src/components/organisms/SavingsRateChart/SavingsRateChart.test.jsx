import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi } from 'vitest';
import SavingsRateChart from './SavingsRateChart.jsx';
import { selectMonthlyHistory } from '../../../store/slices/transactionSlice.js';

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  AreaChart: ({ data, children }) => (
    <div data-testid="area-chart" data-rates={JSON.stringify(data)}>
      {children}
    </div>
  ),
  Area: ({ dataKey, name }) => <div data-testid={`area-${dataKey}`}>{name}</div>,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
}));

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

describe('SavingsRateChart', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders title, description, and empty chart when history is empty', () => {
    useSelector.mockImplementation((selector) => {
      if (selector === selectMonthlyHistory) return [];
      return undefined;
    });

    render(<SavingsRateChart />);
    expect(screen.getByRole('heading', { name: 'reports.savings_rate' })).toBeInTheDocument();
    expect(screen.getByText('reports.savings_rate_desc')).toBeInTheDocument();
    expect(screen.getByTestId('area-chart')).toHaveAttribute('data-rates', '[]');
  });

  it('computes non-negative savings rates including zero-income and overspending months', () => {
    useSelector.mockImplementation((selector) => {
      if (selector === selectMonthlyHistory) {
        return [
          { month: '2026-01', income: 1000, expenses: 250 },
          { month: '2026-02', income: 500, expenses: 700 },
          { month: '2026-03', income: 0, expenses: 100 },
        ];
      }
      return undefined;
    });

    render(<SavingsRateChart />);
    const parsed = JSON.parse(screen.getByTestId('area-chart').getAttribute('data-rates'));
    expect(parsed).toEqual([
      { month: '2026-01', rate: '75.0' },
      { month: '2026-02', rate: '0.0' },
      { month: '2026-03', rate: '0.0' },
    ]);
    expect(screen.getByTestId('area-rate')).toHaveTextContent('reports.savings_rate');
  });
});
