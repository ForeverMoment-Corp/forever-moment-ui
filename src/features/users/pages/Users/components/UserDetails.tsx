import { useState, useRef, useEffect, useMemo } from 'react';
import { Dropdown } from '@/components/common/Dropdown';
import { Ban, Trash2, UserX } from 'lucide-react';
import { TabFooter } from '@/components/common/TabFooter';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { cn } from '@/utils/cn';
import type { UserType } from './Users';

interface UserDetailsProps {
    user: UserType & { rolesData?: any[] };
    onEdit: () => void;
    updateUser: (id: number, data: any) => Promise<any>;
    onDirtyChange?: (isDirty: boolean, changes: any[]) => void;
    /** DELETE /admin/user/profile/{id}: removes the profile, keeps the login. Omitted for protected users. */
    onDeleteProfile?: () => void;
    /** POST /admin/user/deleteAccount: removes the profile and the login. Omitted for protected users. */
    onDeleteAccount?: () => void;
}

export const UserDetails = ({ user, updateUser, onDirtyChange, onDeleteProfile, onDeleteAccount }: UserDetailsProps) => {
    const [editingField, setEditingField] = useState<string | null>(null);
    const [editValue, setEditValue] = useState<string>('');
    const [isSaving, setIsSaving] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const consolidatedData = useMemo(() => ({
        fullName: user.fullName || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        preferredCity: user.preferredCity || '',
        roleId: user.roleIds && user.roleIds.length > 0 ? user.roleIds[0] : (user.roleId ?? null)
    }), [user]);

    const fieldMapping = useMemo(() => ({
        fullName: 'Full Name',
        email: 'Email',
        phoneNumber: 'Phone Number',
        preferredCity: 'City',
        roleId: 'Role'
    }), []);

    const {
        localData,
        updateField,
        isDirty,
        handleDiscard,
        changes
    } = useUnsavedChanges({
        originalData: consolidatedData,
        fieldMapping,
        onDirtyChange
    });

    useEffect(() => {
        if (editingField && inputRef.current) {
            inputRef.current.focus();
        }
    }, [editingField]);

    const handleEditStart = (field: string, value: any) => {
        setEditingField(field);
        setEditValue(String(value));
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            setEditingField(null);
        } else if (e.key === 'Escape') {
            setEditingField(null);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateUser(user.id, localData);
        } catch (e) {
            console.error("Failed to update user", e);
        } finally {
            setIsSaving(false);
        }
    };

    const renderEditableField = (label: string, fieldKey: any, value: any, disabled = false) => {
        const isEditing = editingField === fieldKey;

        return (
            <div className={cn("flex flex-col gap-1 p-3 -mx-3 rounded-xl transition-colors", disabled ? "" : "group hover:bg-slate-50 dark:hover:bg-gray-800/50")}>
                <div className="text-sm font-medium text-slate-500 dark:text-gray-400">{label}</div>
                {isEditing && !disabled ? (
                    <input
                        ref={inputRef}
                        type="text"
                        value={editValue}
                        onChange={(e) => {
                            setEditValue(e.target.value);
                            updateField(fieldKey, e.target.value);
                        }}
                        onBlur={() => setEditingField(null)}
                        onKeyDown={handleKeyDown}
                        className="w-full bg-white dark:bg-gray-900 border border-blue-500 rounded-lg px-3 py-2 text-[15px] focus:ring-4 focus:ring-blue-500/10 outline-none transition-all shadow-sm"
                    />
                ) : (
                    <div
                        className={cn("text-[15px] min-h-[24px] pr-4 relative", disabled ? "text-slate-500 dark:text-slate-400 group-hover:cursor-not-allowed" : "cursor-text text-slate-900 dark:text-white")}
                        onClick={() => !disabled && handleEditStart(fieldKey, value || '')}
                    >
                        {value || <span className="text-slate-400 italic font-normal">Not specified</span>}
                        {disabled ? (
                            <Ban className="w-3.5 h-3.5 absolute right-2 top-1 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        ) : (
                            <svg className="w-3.5 h-3.5 absolute right-2 top-1 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                        )}
                    </div>
                )}
            </div>
        );
    };

    const roleOptions = user.rolesData ? user.rolesData.map(r => ({ label: r.roleName, value: String(r.id) })) : [];
    const activeRoleLabel = user.rolesData?.find(r => String(r.id) === String(localData.roleId))?.roleName || 'No Role';

    return (
        <div className="space-y-3 pb-20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderEditableField('Full Name', 'fullName', localData.fullName)}
                {renderEditableField('Email', 'email', localData.email, true)}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="group flex flex-col gap-1 p-3 -mx-3 rounded-xl hover:bg-slate-50 dark:hover:bg-gray-800/50 transition-colors">
                    <div className="text-sm font-medium text-slate-500 dark:text-gray-400">
                        Role
                    </div>
                    {editingField === 'roleId' ? (
                        <Dropdown
                            label=""
                            options={roleOptions}
                            value={String(localData.roleId)}
                            onChange={(val) => {
                                updateField('roleId', parseInt(val, 10));
                                setEditingField(null);
                            }}
                            placeholder="Select Role"
                            searchable={false}
                        />
                    ) : (
                        <div
                            className="text-[15px] min-h-[24px] pr-4 relative cursor-pointer w-max flex items-center"
                            onClick={() => setEditingField('roleId')}
                        >
                            <span className={cn(
                                'inline-flex px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 -ml-2'
                            )}>
                                {activeRoleLabel}
                            </span>
                            <svg className="w-3.5 h-3.5 absolute right-2 top-1 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                        </div>
                    )}
                </div>

                {renderEditableField('Phone', 'phoneNumber', localData.phoneNumber)}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderEditableField('City', 'preferredCity', localData.preferredCity)}
            </div>

            {(onDeleteProfile || onDeleteAccount) && (
                <div className="mt-6 rounded-xl border border-red-200 dark:border-red-900/40 overflow-hidden">
                    <div className="px-3 py-2 bg-red-50 dark:bg-red-900/10 text-[10px] font-semibold tracking-[0.09em] uppercase text-red-600 dark:text-red-400">
                        Danger zone
                    </div>
                    {onDeleteProfile && (
                        <div className="flex items-center gap-3 px-3 py-3 border-t border-red-100 dark:border-red-900/30">
                            <div className="flex-1 min-w-0">
                                <div className="text-[13.5px] font-semibold text-slate-900 dark:text-white">Delete profile</div>
                                <div className="text-[12.5px] text-slate-500 dark:text-slate-400">Removes the profile only. The login account is kept.</div>
                            </div>
                            <button
                                onClick={onDeleteProfile}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-red-200 bg-white text-[13px] font-semibold text-red-600 transition-all hover:bg-red-50 dark:border-red-900/50 dark:bg-gray-900 dark:text-red-400 dark:hover:bg-red-900/20"
                            >
                                <Trash2 size={14} /> Delete profile
                            </button>
                        </div>
                    )}
                    {onDeleteAccount && (
                        <div className="flex items-center gap-3 px-3 py-3 border-t border-red-100 dark:border-red-900/30">
                            <div className="flex-1 min-w-0">
                                <div className="text-[13.5px] font-semibold text-slate-900 dark:text-white">Delete account & login</div>
                                <div className="text-[12.5px] text-slate-500 dark:text-slate-400">Permanently removes the profile and the login. The user can no longer sign in.</div>
                            </div>
                            <button
                                onClick={onDeleteAccount}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-red-600 text-[13px] font-semibold text-white transition-all hover:bg-red-700"
                            >
                                <UserX size={14} /> Delete account
                            </button>
                        </div>
                    )}
                </div>
            )}

            <TabFooter
                isDirty={isDirty}
                isSaving={isSaving}
                onSave={handleSave}
                onDiscard={handleDiscard}
                changes={changes}
            />
        </div>
    );
};
