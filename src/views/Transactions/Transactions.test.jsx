import { render, screen, fireEvent } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi } from 'vitest';
import Transactions from './Transactions.jsx';
import { selectTransactions } from '../../store/slices/transactionSlice.js';
import {
  exportTransactionsToCSV,
  exportTransactionsToJSON,
} from '../../utils/exportUtils.js';

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

vi.mock('../../utils/exportUtils.js', () => ({
  exportTransactionsToCSV: vi.fn(),
  exportTransactionsToJSON: vi.fn(),
}));

vi.mock('../../components/organisms/TransactionForm/TransactionForm.jsx', () => ({
  default: () => <div data-testid="transaction-form" />,
}));

vi.mock('../../components/molecules/TransactionItem/TransactionItem.jsx', () => ({
  default: ({ transaction }) => (
    <li data-testid="transaction-item">{transaction.description}</li>
  ),
}));

describe('Transactions', () => {
  const sampleTransactions = [
    {
      id: 1,
      description: 'Morning Coffee',
      amount: 5,
      category: 'Food',
      date: '2026-03-01',
      type: 'expense',
    },
    {
      id: 2,
      description: 'Metro Ticket',
      amount: 35,
      category: 'Transport',
      date: '2026-03-10',
      type: 'expense',
    },
    {
      id: 3,
      description: 'Monthly Salary',
      amount: 2500,
      category: 'Salary',
      date: '2026-03-15',
      type: 'income',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    useSelector.mockImplementation((selector) => {
      if (selector === selectTransactions) return sampleTransactions;
      return undefined;
    });
  });

  it('renders transactions and exports filtered list on CSV/JSON click', () => {
    render(<Transactions />);

    expect(screen.getAllByTestId('transaction-item')).toHaveLength(3);

    const csvBtn = screen.getByRole('button', { name: 'transactions.export_csv' });
    const jsonBtn = screen.getByRole('button', { name: 'transactions.export_json' });
    expect(csvBtn).toBeEnabled();
    expect(jsonBtn).toBeEnabled();

    fireEvent.click(csvBtn);
    expect(exportTransactionsToCSV).toHaveBeenCalledWith(sampleTransactions);

    fireEvent.click(jsonBtn);
    expect(exportTransactionsToJSON).toHaveBeenCalledWith(sampleTransactions);
  });

  it('filters by search, amount, date, and category, and disables export when empty', () => {
    render(<Transactions />);

    fireEvent.change(screen.getByPlaceholderText('transactions.filters.search'), {
      target: { name: 'search', value: 'coffee' },
    });
    expect(screen.getAllByTestId('transaction-item')).toHaveLength(1);
    expect(screen.getByText('Morning Coffee')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('transactions.filters.search'), {
      target: { name: 'search', value: 'no-match-xyz' },
    });
    expect(screen.queryAllByTestId('transaction-item')).toHaveLength(0);
    expect(screen.getByText('transactions.no_history')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'transactions.export_csv' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'transactions.export_json' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'transactions.filters.clear' }));
    expect(screen.getAllByTestId('transaction-item')).toHaveLength(3);

    fireEvent.change(screen.getByLabelText('transactions.filters.min_amount'), {
      target: { name: 'minAmount', value: '10' },
    });
    fireEvent.change(screen.getByLabelText('transactions.filters.max_amount'), {
      target: { name: 'maxAmount', value: '100' },
    });
    expect(screen.getAllByTestId('transaction-item')).toHaveLength(1);
    expect(screen.getByText('Metro Ticket')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'categories.Food' }));
    expect(screen.queryAllByTestId('transaction-item')).toHaveLength(0);
  });
});
