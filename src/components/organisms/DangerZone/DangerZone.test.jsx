import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useDispatch } from 'react-redux';
import { vi } from 'vitest';
import { EmailAuthProvider, reauthenticateWithCredential, deleteUser } from 'firebase/auth';
import DangerZone from './DangerZone.jsx';
import { auth } from '../../../config/firebase.js';
import { clearTransactions } from '../../../store/slices/transactionSlice.js';
import { logout } from '../../../store/slices/authSlice.js';
import { deleteUserDataFromFirebase } from '../../../store/firebaseSync.js';

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
}));

vi.mock('firebase/auth', () => ({
  EmailAuthProvider: {
    credential: vi.fn(),
  },
  reauthenticateWithCredential: vi.fn(),
  deleteUser: vi.fn(),
}));

vi.mock('../../../config/firebase.js', () => ({
  auth: {
    currentUser: { uid: 'user123', email: 'demo@example.com' },
  },
}));

vi.mock('../../../store/firebaseSync.js', () => ({
  deleteUserDataFromFirebase: vi.fn(),
}));

describe('DangerZone', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useDispatch.mockReturnValue(dispatchMock);
    auth.currentUser = { uid: 'user123', email: 'demo@example.com' };
  });

  it('renders correctly', () => {
    render(<DangerZone />);
    expect(screen.getByText('settings.danger_zone')).toBeInTheDocument();
    expect(screen.getByText('settings.clear_button')).toBeInTheDocument();
    expect(screen.getByText('settings.delete_account_button')).toBeInTheDocument();
  });

  it('opens modal when clear button is clicked', () => {
    render(<DangerZone />);
    const clearBtn = screen.getByText('settings.clear_button');
    fireEvent.click(clearBtn);
    expect(screen.getByText('settings.modal_title')).toBeInTheDocument();
  });

  it('dispatches clearTransactions on confirmation', () => {
    render(<DangerZone />);
    fireEvent.click(screen.getByText('settings.clear_button'));
    fireEvent.click(screen.getByText('settings.modal_confirm'));
    expect(dispatchMock).toHaveBeenCalledWith(clearTransactions());
  });

  it('requires current password before attempting account deletion', () => {
    render(<DangerZone />);
    fireEvent.click(screen.getByRole('button', { name: 'settings.delete_account_button' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'settings.delete_account_confirm' }));

    expect(screen.getByRole('alert')).toHaveTextContent('settings.delete_account_password_required');
    expect(reauthenticateWithCredential).not.toHaveBeenCalled();
    expect(deleteUserDataFromFirebase).not.toHaveBeenCalled();
    expect(deleteUser).not.toHaveBeenCalled();
  });

  it('reauthenticates, removes RTDB data, deletes Auth user, and logs out in order', async () => {
    const callOrder = [];
    EmailAuthProvider.credential.mockReturnValue('mock-credential');
    reauthenticateWithCredential.mockImplementation(async () => {
      callOrder.push('reauth');
    });
    deleteUserDataFromFirebase.mockImplementation(async () => {
      callOrder.push('rtdb');
    });
    deleteUser.mockImplementation(async () => {
      callOrder.push('deleteUser');
    });

    render(<DangerZone />);
    fireEvent.click(screen.getByRole('button', { name: 'settings.delete_account_button' }));
    fireEvent.change(screen.getByLabelText('settings.delete_account_password_label'), {
      target: { value: 'Secret123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'settings.delete_account_confirm' }));

    await waitFor(() => {
      expect(dispatchMock).toHaveBeenCalledWith(logout());
    });

    expect(EmailAuthProvider.credential).toHaveBeenCalledWith('demo@example.com', 'Secret123!');
    expect(callOrder).toEqual(['reauth', 'rtdb', 'deleteUser']);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each([
    ['auth/wrong-password', 'settings.delete_account_wrong_password'],
    ['auth/invalid-credential', 'settings.delete_account_wrong_password'],
    ['auth/requires-recent-login', 'settings.delete_account_requires_recent_login'],
    ['auth/network-request-failed', 'settings.delete_account_error'],
  ])('maps %s error to %s without deleting data or logging out', async (code, expectedKey) => {
    EmailAuthProvider.credential.mockReturnValue('mock-credential');
    reauthenticateWithCredential.mockRejectedValue({ code });

    render(<DangerZone />);
    fireEvent.click(screen.getByRole('button', { name: 'settings.delete_account_button' }));
    fireEvent.change(screen.getByLabelText('settings.delete_account_password_label'), {
      target: { value: 'WrongPass' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'settings.delete_account_confirm' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(expectedKey);
    });

    expect(deleteUserDataFromFirebase).not.toHaveBeenCalled();
    expect(deleteUser).not.toHaveBeenCalled();
    expect(dispatchMock).not.toHaveBeenCalledWith(logout());
  });
});
