import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { EmailAuthProvider, reauthenticateWithCredential, deleteUser } from 'firebase/auth';
import { auth } from '../../../config/firebase.js';
import { clearTransactions } from '../../../store/slices/transactionSlice.js';
import { logout } from '../../../store/slices/authSlice.js';
import { deleteUserDataFromFirebase } from '../../../store/firebaseSync.js';
import Button from '../../atoms/Button/Button.jsx';
import Modal from '../../atoms/Modal/Modal.jsx';
import './DangerZone.css';

const mapDeleteAccountError = (code, t) => {
  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return t('settings.delete_account_wrong_password');
    case 'auth/requires-recent-login':
      return t('settings.delete_account_requires_recent_login');
    default:
      return t('settings.delete_account_error');
  }
};

const DangerZone = () => {
  const { t } = useTranslation();
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const dispatch = useDispatch();

  const handleClearHistory = () => {
    dispatch(clearTransactions());
    setIsClearModalOpen(false);
  };

  const openDeleteModal = () => {
    setCurrentPassword('');
    setDeleteError('');
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setCurrentPassword('');
    setDeleteError('');
    setIsDeleteModalOpen(false);
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      setDeleteError(t('settings.delete_account_password_required'));
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email) {
      setDeleteError(t('settings.delete_account_error'));
      return;
    }

    setIsDeleting(true);
    setDeleteError('');

    try {
      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);
      await deleteUserDataFromFirebase();
      await deleteUser(currentUser);
      setIsDeleteModalOpen(false);
      dispatch(logout());
    } catch (err) {
      setDeleteError(mapDeleteAccountError(err?.code, t));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="danger-zone">
      <h3>{t('settings.danger_zone')}</h3>
      <p className="settings-description">{t('settings.danger_zone_desc')}</p>

      <div className="danger-actions">
        <div className="danger-action">
          <div className="action-info">
            <h4>{t('settings.clear_history')}</h4>
            <p>{t('settings.clear_history_desc')}</p>
          </div>
          <Button variant="outline" onClick={() => setIsClearModalOpen(true)} className="danger-btn">
            {t('settings.clear_button')}
          </Button>
        </div>

        <div className="danger-action">
          <div className="action-info">
            <h4>{t('settings.delete_account')}</h4>
            <p>{t('settings.delete_account_desc')}</p>
          </div>
          <Button variant="outline" onClick={openDeleteModal} className="danger-btn">
            {t('settings.delete_account_button')}
          </Button>
        </div>
      </div>

      <Modal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirm={handleClearHistory}
        title={t('settings.modal_title')}
        message={t('settings.modal_message')}
        confirmText={t('settings.modal_confirm')}
        variant="primary"
      />

      {isDeleteModalOpen && (
        <div className="modal-overlay" onClick={closeDeleteModal}>
          <div
            className="modal-content delete-account-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="delete-account-title">{t('settings.delete_account_modal_title')}</h3>
            <p>{t('settings.delete_account_modal_message')}</p>
            <form onSubmit={handleDeleteAccount} className="delete-account-form">
              <div className="delete-account-field">
                <label htmlFor="delete-account-password">
                  {t('settings.delete_account_password_label')}
                </label>
                <input
                  id="delete-account-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder={t('settings.delete_account_password_placeholder')}
                  disabled={isDeleting}
                  autoComplete="current-password"
                />
              </div>

              {deleteError && (
                <p className="danger-error" role="alert">
                  {deleteError}
                </p>
              )}

              <div className="modal-actions">
                <Button type="button" variant="text" onClick={closeDeleteModal} disabled={isDeleting}>
                  {t('settings.delete_account_cancel')}
                </Button>
                <Button type="submit" variant="primary" className="danger-confirm-btn" disabled={isDeleting}>
                  {isDeleting ? t('settings.delete_account_deleting') : t('settings.delete_account_confirm')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DangerZone;
