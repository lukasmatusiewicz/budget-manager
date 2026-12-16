import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi } from 'vitest';
import TopMerchants from './TopMerchants.jsx';
import {
  selectTopMerchants,
  selectTransactionPreferences,
} from '../../../store/slices/transactionSlice.js';

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  BarChart: ({ data, children }) => (
    <div data-testid="merchants-chart" data-count={data.length}>
      {children}
    </div>
  ),
  Bar: ({ children }) => <div data-testid="merchants-bar">{children}</div>,
  Cell: () => <div data-testid="merchant-cell" />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
}));

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

describe('TopMerchants', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders heading and zero cells when no merchants exist', () => {
    useSelector.mockImplementation((selector) => {
      if (selector === selectTopMerchants) return [];
      if (selector === selectTransactionPreferences) return { currency: 'USD' };
      return undefined;
    });

    render(<TopMerchants />);
    expect(screen.getByText('reports.top_merchants')).toBeInTheDocument();
    expect(screen.getByTestId('merchants-chart')).toHaveAttribute('data-count', '0');
    expect(screen.queryAllByTestId('merchant-cell')).toHaveLength(0);
  });

  it('renders one Cell per top merchant entry', () => {
    useSelector.mockImplementation((selector) => {
      if (selector === selectTopMerchants) {
        return [
          { name: 'Corner Market', value: 120 },
          { name: 'City Transit', value: 45 },
        ];
      }
      if (selector === selectTransactionPreferences) return { currency: 'USD' };
      return undefined;
    });

    render(<TopMerchants />);
    expect(screen.getByTestId('merchants-chart')).toHaveAttribute('data-count', '2');
    expect(screen.getAllByTestId('merchant-cell')).toHaveLength(2);
  });
});
