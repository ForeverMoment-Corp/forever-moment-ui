import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/common/Button';
import { Loader2 } from 'lucide-react';
import { Dropdown } from '@/components/common/Dropdown';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { isRoleNameTakenApi } from '@/features/roles/store/api';

const NAME_TAKEN_ERROR = 'A role with this name already exists';
type NameCheck = 'idle' | 'checking' | 'available' | 'taken' | 'error';

interface RoleFormProps {
    initialData?: { roleName: string; description?: string; active: boolean };
    onSubmit: (data: { roleName: string; description: string; active: boolean }) => void;
    onCancel: () => void;
    submitLabel: string;
    isLoading?: boolean;
    /** Id of the role being edited, so its own name doesn't count as taken. */
    currentId?: number | null;
}

export const RoleForm = ({ initialData, onSubmit, onCancel, submitLabel, isLoading, currentId }: RoleFormProps) => {
    const [formData, setFormData] = useState(initialData || { roleName: '', description: '', active: true });
    const [nameCheck, setNameCheck] = useState<NameCheck>('idle');
    const checkSeq = useRef(0);

    const originalName = (initialData?.roleName || '').trim().toLowerCase();
    const trimmedName = formData.roleName.trim();
    const needsCheck = trimmedName.length > 0 && trimmedName.toLowerCase() !== originalName;

    /** GET /admin/roles/name/{name}; a 404 (no role) resolves without the global error toast. */
    const runNameCheck = async (name: string): Promise<NameCheck> => {
        const seq = ++checkSeq.current;
        setNameCheck('checking');
        try {
            const taken = await isRoleNameTakenApi(name, currentId ?? null);
            const result: NameCheck = taken ? 'taken' : 'available';
            if (seq === checkSeq.current) setNameCheck(result);
            return result;
        } catch {
            if (seq === checkSeq.current) setNameCheck('error');
            return 'error';
        }
    };

    // Debounced uniqueness lookup while typing
    useEffect(() => {
        if (!needsCheck) {
            checkSeq.current++;
            setNameCheck('idle');
            return;
        }
        const timer = setTimeout(() => { runNameCheck(trimmedName); }, 400);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [trimmedName, needsCheck, currentId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (needsCheck) {
            // Re-check on submit unless the debounced lookup already confirmed availability
            const result = nameCheck === 'available' ? nameCheck : await runNameCheck(trimmedName);
            if (result === 'taken') return;
            // 'error': the backend still enforces uniqueness, so let the submit through
        }
        onSubmit({ ...formData, roleName: trimmedName, description: formData.description || '' });
    };

    return (
        <form onSubmit={handleSubmit} className='space-y-3 pt-3 relative'>
            {isLoading && (
                <div className="absolute inset-0 dark:bg-gray-900/50 flex items-center justify-center z-50">
                    <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
                </div>
            )}
            <div>
                <Input
                    label="Role Name"
                    type='text'
                    value={formData.roleName}
                    onChange={(e) => setFormData({ ...formData, roleName: e.target.value })}
                    required
                    disabled={isLoading}
                    error={nameCheck === 'taken' ? NAME_TAKEN_ERROR : undefined}
                />
                {needsCheck && nameCheck === 'checking' && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><Loader2 className="h-3 w-3 animate-spin" /> Checking availability...</p>
                )}
                {needsCheck && nameCheck === 'available' && (
                    <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">Name is available</p>
                )}
            </div>
            <div>
                <Textarea
                    label="Description"
                    rows={3}
                    value={formData.description || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    disabled={isLoading}
                />
            </div>
            <div>
                <Dropdown
                    label="Status"
                    options={[
                        { label: 'Active', value: 'true' },
                        { label: 'Inactive', value: 'false' }
                    ]}
                    value={formData.active ? 'true' : 'false'}
                    onChange={(value) => setFormData({ ...formData, active: value === 'true' })}
                    placeholder="Select Status"
                    searchable={false}
                    disabled={isLoading}
                />
            </div>
            <div className='flex justify-end gap-3 mt-3'>
                <Button type='button' variant='secondary' onClick={onCancel} disabled={isLoading}>Cancel</Button>
                <Button type='submit' variant='default' disabled={isLoading || (needsCheck && nameCheck === 'taken')}>
                    {isLoading ? 'Saving...' : submitLabel}
                </Button>
            </div>
        </form>
    );
};

