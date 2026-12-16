import { render, screen, fireEvent } from '@testing-library/react';
import { useSelector, useDispatch } from 'react-redux';
import { vi } from 'vitest';
import BudgetLimits from './BudgetLimits.jsx';
import {
  selectBudgetLimits,
  selectTransactionPreferences,
  setBudgetLimit,
} from '../../../store/slices/transactionSlice.js';

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
  useDispatch: vi.fn(),
}));

describe('BudgetLimits', () => {
  const mockDispatch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useDispatch.mockReturnValue(mockDispatch);
    useSelector.mockImplementation((selector) => {
      if (selector === selectBudgetLimits) {
        return { Food: 300, Transport: 150, Entertainment: 0, Shopping: 0 };
      }
      if (selector === selectTransactionPreferences) {
        return { currency: 'USD' };
      }
      return undefined;
    });
  });

  it('associates labels with inputs via htmlFor/id and displays current limits', () => {
    render(<BudgetLimits />);

    expect(screen.getByText('settings.budget_limits')).toBeInTheDocument();
    const foodInput = screen.getByLabelText('categories.Food');
    expect(foodInput).toHaveAttribute('id', 'limit-Food');
    expect(foodInput).toHaveValue(300);

    const transportInput = screen.getByLabelText('categories.Transport');
    expect(transportInput).toHaveAttribute('id', 'limit-Transport');
    expect(transportInput).toHaveValue(150);
  });

  it('dispatches setBudgetLimit with parsed positive value', () => {
    render(<BudgetLimits />);

    const foodInput = screen.getByLabelText('categories.Food');
    fireEvent.change(foodInput, { target: { value: '450' } });

    expect(mockDispatch).toHaveBeenCalledWith(
      setBudgetLimit({ category: 'Food', limit: 450 })
    );
  });

  it('clamps negative input to 0 and defaults empty input to 0', () => {
    render(<BudgetLimits />);

    const shoppingInput = screen.getByLabelText('categories.Shopping');
    fireEvent.change(shoppingInput, { target: { value: '-75' } });
    expect(mockDispatch).toHaveBeenCalledWith(
      setBudgetLimit({ category: 'Shopping', limit: 0 })
    );

    const foodInput = screen.getByLabelText('categories.Food');
    fireEvent.change(foodInput, { target: { value: '' } });
    expect(mockDispatch).toHaveBeenCalledWith(
      setBudgetLimit({ category: 'Food', limit: 0 })
    );
  });
});
