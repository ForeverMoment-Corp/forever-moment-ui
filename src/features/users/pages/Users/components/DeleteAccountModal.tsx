import { useState } from 'react';
import { UserX } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Input } from '@/components/common/Input';
import type { UserType } from './Users';

interface DeleteAccountModalProps {
    user: UserType | null;
    isDeleting: boolean;
    onClose: () => void;
    onConfirm: (user: UserType) => void;
}

/**
 * Confirmation for POST /admin/user/deleteAccount: removes the profile AND the login (auth user),
 * so the admin has to type the user's email (or name when there is no email) to enable the button.
 */
export const DeleteAccountModal = ({ user, isDeleting, onClose, onConfirm }: DeleteAccountModalProps) => {
    // Rendered with key={user id}, so the typed confirmation resets per user
    const [confirmText, setConfirmText] = useState('');

    const expected = (user?.email || user?.fullName || '').trim();
    const matches = expected.length > 0 && confirmText.trim().toLowerCase() === expected.toLowerCase();

    return (
        <Modal
            isOpen={!!user}
            onClose={() => !isDeleting && onClose()}
            title="Delete account & login"
            description="This permanently deletes the user's profile and their login account. They will no longer be able to sign in. This cannot be undone."
            icon={UserX}
            variant="danger"
            className="sm:max-w-lg"
            footer={
                <>
                    <button
                        onClick={onClose}
                        disabled={isDeleting}
                        className="flex-1 py-3 px-3 rounded-xl bg-slate-100 dark:bg-gray-800 text-[14px] font-bold text-slate-600 dark:text-slate-300 transition-all hover:bg-slate-200 dark:hover:bg-gray-700 active:scale-[0.98] disabled:opacity-60"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => user && matches && onConfirm(user)}
                        disabled={!matches || isDeleting}
                        className="flex-1 py-3 px-3 rounded-xl bg-red-600 text-[14px] font-bold text-white shadow-sm transition-all hover:bg-red-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isDeleting ? 'Deleting...' : 'Delete account'}
                    </button>
                </>
            }
        >
            <div className="space-y-3 text-[13px] text-slate-600 dark:text-slate-300">
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 dark:border-red-900/40 dark:bg-red-900/10">
                    <div className="font-semibold text-slate-900 dark:text-white">{user?.fullName || 'Unnamed user'}</div>
                    <div className="text-slate-500 dark:text-slate-400">{user?.email || '-'}</div>
                </div>
                <p>
                    Use <span className="font-semibold">Delete profile</span> instead if you only want to remove the profile and keep the login.
                </p>
                <Input
                    label={`Type "${expected}" to confirm`}
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                    disabled={isDeleting}
                    autoComplete="off"
                />
            </div>
        </Modal>
    );
};
