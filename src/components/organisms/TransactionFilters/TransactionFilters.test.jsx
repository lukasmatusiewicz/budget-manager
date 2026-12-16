import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import TransactionFilters from './TransactionFilters.jsx';

describe('TransactionFilters', () => {
  const defaultFilters = {
    search: '',
    dateStart: '',
    dateEnd: '',
    minAmount: '',
    maxAmount: '',
    categories: ['Food'],
  };

  it('calls onFilterChange for search, date, and amount inputs', () => {
    const onFilterChange = vi.fn();
    render(
      <TransactionFilters
        filters={defaultFilters}
        onFilterChange={onFilterChange}
        onClearFilters={vi.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('transactions.filters.search'), {
      target: { name: 'search', value: 'coffee' },
    });
    expect(onFilterChange).toHaveBeenCalledWith('search', 'coffee');

    fireEvent.change(screen.getByLabelText('transactions.filters.date_start'), {
      target: { name: 'dateStart', value: '2026-01-01' },
    });
    expect(onFilterChange).toHaveBeenCalledWith('dateStart', '2026-01-01');

    fireEvent.change(screen.getByLabelText('transactions.filters.min_amount'), {
      target: { name: 'minAmount', value: '10' },
    });
    expect(onFilterChange).toHaveBeenCalledWith('minAmount', '10');
  });

  it('reflects aria-pressed and toggles categories on chip click', () => {
    const onFilterChange = vi.fn();
    render(
      <TransactionFilters
        filters={defaultFilters}
        onFilterChange={onFilterChange}
        onClearFilters={vi.fn()}
      />
    );

    const foodBtn = screen.getByRole('button', { name: 'categories.Food' });
    const transportBtn = screen.getByRole('button', { name: 'categories.Transport' });

    expect(foodBtn).toHaveAttribute('aria-pressed', 'true');
    expect(transportBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(foodBtn);
    expect(onFilterChange).toHaveBeenCalledWith('categories', []);

    fireEvent.click(transportBtn);
    expect(onFilterChange).toHaveBeenCalledWith('categories', ['Food', 'Transport']);
  });

  it('calls onClearFilters when clear button is clicked', () => {
    const onClearFilters = vi.fn();
    render(
      <TransactionFilters
        filters={defaultFilters}
        onFilterChange={vi.fn()}
        onClearFilters={onClearFilters}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'transactions.filters.clear' }));
    expect(onClearFilters).toHaveBeenCalledTimes(1);
  });
});
