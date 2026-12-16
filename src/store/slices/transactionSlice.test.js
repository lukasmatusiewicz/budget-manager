import { describe, it, expect } from 'vitest';
import reducer, { 
  addTransaction, 
  removeTransaction, 
  updateTransactionCategory, 
  updateTransactionDate, 
  clearTransactions,
  setAllData,
  setPreferences,
  setBudgetLimit,
  setRecurringItems,
  addSubscription,
  removeSubscription,
  selectTotals,
  selectBalance,
  selectMonthlyCategorySpending,
  selectMonthlyHistory,
  selectTopMerchants
} from './transactionSlice.js';
import { logout } from './authSlice.js';

describe('transactionSlice', () => {
  const initialState = {
    items: [],
    preferences: {
      defaultType: 'expense',
      defaultCategory: 'Food',
      currency: 'USD'
    },
    budgetLimits: {},
    recurringItems: {
      salary: 0,
      rent: 0,
      subscriptions: []
    }
  };

  it('should return initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle addTransaction', () => {
    const item = { id: 1, amount: 100, type: 'income' };
    const actual = reducer(initialState, addTransaction(item));
    expect(actual.items).toHaveLength(1);
    expect(actual.items[0]).toEqual(item);
  });

  it('should handle removeTransaction', () => {
    const state = { ...initialState, items: [{ id: 1 }, { id: 2 }] };
    const actual = reducer(state, removeTransaction(1));
    expect(actual.items).toHaveLength(1);
    expect(actual.items[0].id).toBe(2);
  });

  it('should handle updateTransactionCategory', () => {
    const state = { ...initialState, items: [{ id: 1, category: 'Food' }] };
    const actual = reducer(state, updateTransactionCategory({ id: 1, category: 'Transport' }));
    expect(actual.items[0].category).toBe('Transport');
  });

  it('should handle updateTransactionDate', () => {
    const state = { ...initialState, items: [{ id: 1, date: '2023-01-01' }] };
    const actual = reducer(state, updateTransactionDate({ id: 1, date: '2023-01-02' }));
    expect(actual.items[0].date).toBe('2023-01-02');
  });

  it('should handle clearTransactions', () => {
    const state = { ...initialState, items: [{ id: 1 }] };
    const actual = reducer(state, clearTransactions());
    expect(actual.items).toHaveLength(0);
  });

  it('should handle setAllData', () => {
    const data = { 
      items: [{ id: 1 }], 
      preferences: { currency: 'EUR', defaultType: 'income', defaultCategory: 'Salary' } 
    };
    const actual = reducer(initialState, setAllData(data));
    expect(actual.items).toHaveLength(1);
    expect(actual.preferences.currency).toBe('EUR');
  });

  it('should handle setPreferences', () => {
    const actual = reducer(initialState, setPreferences({ currency: 'PLN' }));
    expect(actual.preferences.currency).toBe('PLN');
  });

  it('should handle setBudgetLimit', () => {
    const actual = reducer(initialState, setBudgetLimit({ category: 'Food', limit: 400 }));
    expect(actual.budgetLimits.Food).toBe(400);
  });

  it('should handle setRecurringItems', () => {
    const actual = reducer(initialState, setRecurringItems({ salary: 3500, rent: 1200 }));
    expect(actual.recurringItems.salary).toBe(3500);
    expect(actual.recurringItems.rent).toBe(1200);
    expect(actual.recurringItems.subscriptions).toEqual([]);
  });

  it('should handle addSubscription and removeSubscription', () => {
    const sub = { id: 10, name: 'Streaming', amount: 12, frequency: 'monthly' };
    const added = reducer(initialState, addSubscription(sub));
    expect(added.recurringItems.subscriptions).toEqual([sub]);

    const removed = reducer(added, removeSubscription(10));
    expect(removed.recurringItems.subscriptions).toEqual([]);
  });

  it('should safely hydrate partial RTDB payloads in setAllData', () => {
    const partial = {
      preferences: { currency: 'PLN' },
      recurringItems: { salary: 5000 }
    };
    const actual = reducer(initialState, setAllData(partial));
    expect(actual.items).toEqual([]);
    expect(actual.budgetLimits).toEqual({});
    expect(actual.preferences).toEqual({
      defaultType: 'expense',
      defaultCategory: 'Food',
      currency: 'PLN'
    });
    expect(actual.recurringItems).toEqual({
      salary: 5000,
      rent: 0,
      subscriptions: []
    });
  });

  it('should reset to initialState on logout', () => {
    const populatedState = {
      items: [{ id: 1, amount: 50 }],
      preferences: { defaultType: 'income', defaultCategory: 'Salary', currency: 'EUR' },
      budgetLimits: { Food: 200 },
      recurringItems: { salary: 3000, rent: 1000, subscriptions: [{ id: 1, amount: 10 }] }
    };
    expect(reducer(populatedState, logout())).toEqual(initialState);
  });

  describe('selectors', () => {
    const state = {
      transactions: {
        items: [
          { type: 'income', amount: 1000 },
          { type: 'expense', amount: 300 },
          { type: 'expense', amount: 200 }
        ],
        recurringItems: {
          salary: 0,
          rent: 0,
          subscriptions: []
        }
      }
    };

    it('selectTotals should calculate income and expenses', () => {
      const totals = selectTotals(state);
      expect(totals).toEqual({ income: 1000, expenses: 500 });
    });

    it('selectTotals should handle missing recurring.subscriptions', () => {
      const partialState = {
        transactions: {
          items: [{ type: 'income', amount: 1000 }],
          recurringItems: { salary: 500 }
        }
      };
      expect(selectTotals(partialState)).toEqual({ income: 1500, expenses: 0 });
    });

    it('selectBalance should calculate balance', () => {
      const balance = selectBalance(state);
      expect(balance).toBe(500);
    });

    it('selectTotals should include recurring salary, rent, weekly and monthly subscriptions', () => {
      const recurringState = {
        transactions: {
          items: [{ type: 'income', amount: 200 }],
          recurringItems: {
            salary: 3000,
            rent: 1000,
            subscriptions: [
              { id: 1, amount: 25, frequency: 'weekly' },
              { id: 2, amount: 15, frequency: 'monthly' },
            ],
          },
        },
      };
      expect(selectTotals(recurringState)).toEqual({ income: 3200, expenses: 1115 });
    });

    it('selectMonthlyCategorySpending should sum current-month expenses by category', () => {
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const currentMonthDate = `${yyyy}-${mm}-15`;
      const prevYearDate = `${yyyy - 1}-${mm}-15`;

      const monthlyState = {
        transactions: {
          items: [
            { type: 'expense', category: 'Food', amount: 40, date: currentMonthDate },
            { type: 'expense', category: 'Food', amount: 60, date: currentMonthDate },
            { type: 'income', category: 'Salary', amount: 500, date: currentMonthDate },
            { type: 'expense', category: 'Food', amount: 999, date: prevYearDate },
          ],
        },
      };

      expect(selectMonthlyCategorySpending(monthlyState)).toEqual({ Food: 100 });
      expect(selectMonthlyCategorySpending({ transactions: { items: [] } })).toEqual({});
    });

    it('selectMonthlyHistory should aggregate and sort months chronologically', () => {
      const historyState = {
        transactions: {
          items: [
            { type: 'expense', category: 'Food', amount: 80, date: '2026-03-05' },
            { type: 'income', category: 'Salary', amount: 2000, date: '2026-01-10' },
            { type: 'expense', category: 'Rent', amount: 900, date: '2026-01-12' },
          ],
        },
      };

      expect(selectMonthlyHistory(historyState)).toEqual([
        { month: '2026-01', income: 2000, expenses: 900, categories: { Rent: 900 } },
        { month: '2026-03', income: 0, expenses: 80, categories: { Food: 80 } },
      ]);
      expect(selectMonthlyHistory({ transactions: { items: [] } })).toEqual([]);
    });

    it('selectTopMerchants should rank top 10 expense merchants and default missing descriptions to Unknown', () => {
      const manyExpenses = Array.from({ length: 11 }, (_, idx) => ({
        type: 'expense',
        description: `Merchant ${idx + 1}`,
        amount: (idx + 1) * 10,
      }));
      manyExpenses.push({ type: 'expense', description: '', amount: 500 });
      manyExpenses.push({ type: 'income', description: 'Employer', amount: 9999 });

      const top = selectTopMerchants({ transactions: { items: manyExpenses } });
      expect(top).toHaveLength(10);
      expect(top[0]).toEqual({ name: 'Unknown', value: 500 });
      expect(top[1]).toEqual({ name: 'Merchant 11', value: 110 });
      expect(selectTopMerchants({ transactions: { items: [] } })).toEqual([]);
    });
  });
});
