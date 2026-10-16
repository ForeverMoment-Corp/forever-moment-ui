import { useState, useRef, useEffect, useMemo } from 'react';
import { EditableStatusBadge } from '@/components/common/EditableStatusBadge';
import { TabFooter } from '@/components/common/TabFooter';
import toast from 'react-hot-toast';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { StatusBadge } from '@/components/common/StatusBadge';
import { dateFormatTo } from '@/utils/date';
import { toIsoDate } from '@/utils/serviceApi';
import { isProtectedRole, isRoleNameTakenApi } from '@/features/roles/store/api';
import type { RoleType } from './Roles';

interface RoleDetailsProps {
    role: RoleType;
    updateRole: (id: number, data: any) => Promise<any>;
    onDirtyChange?: (isDirty: boolean, changes: any[]) => void;
    /** Immediate PATCH activate/deactivate (deactivation is confirmed by the parent). */
    onToggleActive: (active: boolean) => void;
    isToggling?: boolean;
}

export const RoleDetails = ({ role, updateRole, onDirtyChange, onToggleActive, isToggling }: RoleDetailsProps) => {
    const [editingField, setEditingField] = useState<string | null>(null);
    const [editValue, setEditValue] = useState<string>('');
    const [isSaving, setIsSaving] = useState(false);
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

    const consolidatedData = useMemo(() => ({
        roleName: role.roleName || '',
        description: role.description || '',
    }), [role]);

    // Status is not part of the save form: it is toggled immediately via activate/deactivate
    const fieldMapping = useMemo(() => ({
        roleName: 'Role Name',
        description: 'Description',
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
            const newName = String(localData.roleName || '').trim();
            if (!newName) {
                toast.error('Role name is required');
                return;
            }
            // Renamed: GET /admin/roles/name/{name} must not find another role
            if (newName.toLowerCase() !== (role.roleName || '').trim().toLowerCase()
                && await isRoleNameTakenApi(newName, role.id)) {
                toast.error('A role with this name already exists');
                return;
            }
            await updateRole(role.id, {
                ...localData,
                roleName: newName,
                active: role.active,
                permissionLevel: role.permissionLevel,
                systemRole: role.systemRole,
            });
        } catch (e) {
            console.error("Failed to update role", e);
        } finally {
            setIsSaving(false);
        }
    };

    const renderEditableField = (label: string, fieldKey: any, value: any, isTextArea = false) => {
        const isEditing = editingField === fieldKey;

        return (
            <div className="group flex flex-col gap-1 p-3 -mx-3 rounded-xl hover:bg-slate-50 dark:hover:bg-gray-800/50 transition-colors">
                <div className="text-sm font-medium text-slate-500 dark:text-gray-400">{label}</div>
                {isEditing ? (
                    isTextArea ? (
                        <textarea
                            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                            value={editValue}
                            onChange={(e) => {
                                setEditValue(e.target.value);
                                updateField(fieldKey, e.target.value);
                            }}
                            onBlur={() => setEditingField(null)}
                            onKeyDown={handleKeyDown}
                            className="w-full bg-white dark:bg-gray-900 border border-blue-500 rounded-lg px-3 py-2 text-[15px] focus:ring-4 focus:ring-blue-500/10 outline-none transition-all shadow-sm min-h-[100px] resize-y"
                        />
                    ) : (
                        <input
                            ref={inputRef as React.RefObject<HTMLInputElement>}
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
                    )
                ) : (
                    <div
                        className="text-[15px] text-slate-900 dark:text-white cursor-text min-h-[24px] pr-4 relative"
                        onClick={() => handleEditStart(fieldKey, value || '')}
                    >
                        {value || <span className="text-slate-400 italic font-normal">Not specified</span>}
                        <svg className="w-3.5 h-3.5 absolute right-2 top-1 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-3 pb-20">
            <div className="flex flex-col md:flex-row md:items-start md:gap-4">
                <div className="flex-1">
                    {renderEditableField('Role Name', 'roleName', localData.roleName)}
                </div>

                <div className="group relative md:w-1/3 shrink-0">
                    <div className="text-sm font-medium text-slate-500 dark:text-gray-400 mb-1 flex items-center gap-1.5 p-3 -mx-3 pb-0">
                        Status
                    </div>
                    <div className={`flex items-center -mx-1 mt-1 ${isToggling ? 'opacity-50 pointer-events-none' : ''}`}>
                        <EditableStatusBadge
                            status={role.active ? 'true' : 'false'}
                            options={[
                                { label: 'Active', value: 'true' },
                                { label: 'Inactive', value: 'false' }
                            ]}
                            onChange={isProtectedRole(role) ? undefined : (val) => onToggleActive(val === 'true')}
                        />
                    </div>
                </div>
            </div>

            {renderEditableField('Description', 'description', localData.description, true)}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1 p-3 -mx-3">
                    <div className="text-sm font-medium text-slate-500 dark:text-gray-400">Permission Level</div>
                    <div className="text-[15px] text-slate-900 dark:text-white">{role.permissionLevel ?? '-'}</div>
                </div>
                <div className="flex flex-col gap-1 p-3 -mx-3">
                    <div className="text-sm font-medium text-slate-500 dark:text-gray-400">Type</div>
                    <div>
                        <StatusBadge status={role.systemRole ? 'System' : 'Custom'} variant={role.systemRole ? 'info' : 'neutral'} />
                    </div>
                </div>
                <div className="flex flex-col gap-1 p-3 -mx-3">
                    <div className="text-sm font-medium text-slate-500 dark:text-gray-400">Created</div>
                    <div className="text-[15px] text-slate-900 dark:text-white">
                        {(() => {
                            const created = toIsoDate(role.createdAt);
                            return created ? dateFormatTo(created, 'dd MMM yyyy, hh:mm a') : '-';
                        })()}
                    </div>
                </div>
            </div>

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
