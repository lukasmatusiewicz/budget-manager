import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Reports from './Reports.jsx';

vi.mock('../../components/organisms/CategoryStructure/CategoryStructure.jsx', () => ({
  default: ({ type, title }) => (
    <div data-testid={`category-structure-${type}`}>{title}</div>
  ),
}));

vi.mock('../../components/organisms/QuickStatsTable/QuickStatsTable.jsx', () => ({
  default: () => <div data-testid="quick-stats-table" />,
}));

vi.mock('../../components/organisms/DailyStats/DailyStats.jsx', () => ({
  default: () => <div data-testid="daily-stats" />,
}));

vi.mock('../../components/organisms/IncomeVsExpense/IncomeVsExpense.jsx', () => ({
  default: () => <div data-testid="income-vs-expense" />,
}));

vi.mock('../../components/organisms/MonthlySpendingTrends/MonthlySpendingTrends.jsx', () => ({
  default: () => <div data-testid="monthly-spending-trends" />,
}));

vi.mock('../../components/organisms/CategoryComparison/CategoryComparison.jsx', () => ({
  default: () => <div data-testid="category-comparison" />,
}));

vi.mock('../../components/organisms/TopMerchants/TopMerchants.jsx', () => ({
  default: () => <div data-testid="top-merchants" />,
}));

vi.mock('../../components/organisms/SavingsRateChart/SavingsRateChart.jsx', () => ({
  default: () => <div data-testid="savings-rate-chart" />,
}));

describe('Reports', () => {
  it('renders reports heading and all analytics dashboard widgets', () => {
    render(<Reports />);

    expect(screen.getByRole('heading', { name: 'reports.title' })).toBeInTheDocument();
    expect(screen.getByTestId('category-structure-expense')).toHaveTextContent('reports.expenses_structure');
    expect(screen.getByTestId('category-structure-income')).toHaveTextContent('reports.incomes_structure');
    expect(screen.getByTestId('quick-stats-table')).toBeInTheDocument();
    expect(screen.getByTestId('daily-stats')).toBeInTheDocument();
    expect(screen.getByTestId('income-vs-expense')).toBeInTheDocument();
    expect(screen.getByTestId('monthly-spending-trends')).toBeInTheDocument();
    expect(screen.getByTestId('category-comparison')).toBeInTheDocument();
    expect(screen.getByTestId('top-merchants')).toBeInTheDocument();
    expect(screen.getByTestId('savings-rate-chart')).toBeInTheDocument();
  });
});
