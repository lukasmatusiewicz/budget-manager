import { render, screen, fireEvent } from '@testing-library/react';
import { useSelector, useDispatch } from 'react-redux';
import { vi } from 'vitest';
import RecurringSettings from './RecurringSettings.jsx';
import {
  selectRecurringItems,
  selectTransactionPreferences,
  setRecurringItems,
  addSubscription,
  removeSubscription,
} from '../../../store/slices/transactionSlice.js';

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
  useDispatch: vi.fn(),
}));

describe('RecurringSettings', () => {
  const mockDispatch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useDispatch.mockReturnValue(mockDispatch);
    useSelector.mockImplementation((selector) => {
      if (selector === selectRecurringItems) {
        return {
          salary: 3000,
          rent: 950,
          subscriptions: [
            { id: 101, name: 'Cloud Storage', amount: 9.99, frequency: 'monthly' },
          ],
        };
      }
      if (selector === selectTransactionPreferences) {
        return { currency: 'USD' };
      }
      return undefined;
    });
  });

  it('clamps negative salary and rent values to 0', () => {
    render(<RecurringSettings />);

    fireEvent.change(screen.getByLabelText('settings.monthly_salary'), {
      target: { value: '-500' },
    });
    expect(mockDispatch).toHaveBeenCalledWith(setRecurringItems({ salary: 0 }));

    fireEvent.change(screen.getByLabelText('settings.monthly_rent'), {
      target: { value: '1100' },
    });
    expect(mockDispatch).toHaveBeenCalledWith(setRecurringItems({ rent: 1100 }));
  });

  it('rejects whitespace-only subscription names or non-positive amounts', () => {
    render(<RecurringSettings />);

    const nameInput = screen.getByLabelText('settings.sub_name');
    const amountInput = screen.getByLabelText('common.amount');
    const saveBtn = screen.getByRole('button', { name: 'common.save' });

    fireEvent.change(nameInput, { target: { value: '   ' } });
    fireEvent.change(amountInput, { target: { value: '15' } });
    fireEvent.click(saveBtn);
    expect(mockDispatch).not.toHaveBeenCalled();

    fireEvent.change(nameInput, { target: { value: 'Music' } });
    fireEvent.change(amountInput, { target: { value: '0' } });
    fireEvent.click(saveBtn);
    expect(mockDispatch).not.toHaveBeenCalled();

    fireEvent.change(amountInput, { target: { value: '-5' } });
    fireEvent.click(saveBtn);
    expect(mockDispatch).not.toHaveBeenCalled();
  });

  it('adds a trimmed valid subscription and resets inputs, and removes existing subscriptions', () => {
    render(<RecurringSettings />);

    const nameInput = screen.getByLabelText('settings.sub_name');
    const amountInput = screen.getByLabelText('common.amount');
    const freqSelect = screen.getByLabelText('settings.frequency');
    const saveBtn = screen.getByRole('button', { name: 'common.save' });

    fireEvent.change(nameInput, { target: { value: '  Gym Pass  ' } });
    fireEvent.change(amountInput, { target: { value: '29.5' } });
    fireEvent.change(freqSelect, { target: { value: 'weekly' } });
    fireEvent.click(saveBtn);

    expect(mockDispatch).toHaveBeenCalledWith(
      addSubscription(
        expect.objectContaining({
          name: 'Gym Pass',
          amount: 29.5,
          frequency: 'weekly',
        })
      )
    );
    expect(nameInput).toHaveValue('');
    expect(amountInput).toHaveValue(null);

    expect(screen.getByText('Cloud Storage')).toBeInTheDocument();
    expect(screen.getByText('-$9.99')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'common.delete Cloud Storage' }));
    expect(mockDispatch).toHaveBeenCalledWith(removeSubscription(101));
  });
});
