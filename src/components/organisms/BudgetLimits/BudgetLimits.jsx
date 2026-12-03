import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { selectBudgetLimits, setBudgetLimit, selectTransactionPreferences } from '../../../store/slices/transactionSlice.js';
import { getCurrencySymbol } from '../../../utils/formatters.js';
import './BudgetLimits.css';

const BudgetLimits = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const limits = useSelector(selectBudgetLimits);
  const { currency } = useSelector(selectTransactionPreferences);
  const currencySymbol = getCurrencySymbol(currency);

  const handleLimitChange = (category, value) => {
    const parsed = parseFloat(value);
    const limit = Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
    dispatch(setBudgetLimit({ category, limit }));
  };

  const categoriesToTrack = ['Food', 'Transport', 'Entertainment', 'Shopping'];

  return (
    <div className="budget-limits">
      <h3>{t('settings.budget_limits')}</h3>
      <p className="settings-description">{t('settings.budget_limits_desc')}</p>
      
      <div className="limits-grid">
        {categoriesToTrack.map(cat => (
          <div key={cat} className="limit-item">
            <label className="limit-label" htmlFor={`limit-${cat}`}>{t(`categories.${cat}`)}</label>
            <div className="limit-input-wrapper">
              <span className="limit-currency">{currencySymbol}</span>
              <input
                id={`limit-${cat}`}
                type="number"
                className="limit-input"
                value={limits[cat] || ''}
                onChange={(e) => handleLimitChange(cat, e.target.value)}
                placeholder="0"
                min="0"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BudgetLimits;
