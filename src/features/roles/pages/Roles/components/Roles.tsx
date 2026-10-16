import { useState, useEffect, useRef } from 'react';
import { PowerOff } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { RoleForm } from './RoleForm';
import { DeleteModal } from '@/components/common/DeleteModal';
import { RolesSplitView } from './RolesSplitView';
import toast from 'react-hot-toast';
import * as types from '@/features/roles/store/action-types';
import { fetchRoleByIdApi, type RoleView } from '@/features/roles/store/api';
import '../../css/styles.scss';

interface RolesProps {
    data: any;
    loading: boolean;
    error: string | null;
    status: string;
    view: RoleView;
    togglingId: number | null;
    getRolesData: (view?: RoleView) => void;
    createRole: (data: any) => void;
    updateRole: (id: number, data: any) => void;
    deleteRole: (id: number) => void;
    setRoleActive: (id: number, active: boolean) => Promise<unknown>;
    resetStatus: () => void;
}

export interface RoleType {
    id: number;
    roleName: string;
    description: string;
    active: boolean;
    permissionLevel?: number;
    systemRole?: boolean;
    createdAt?: unknown;
    userCount?: number | null;
}

const Roles = ({
    data,
    loading,
    error,
    status,
    view,
    togglingId,
    getRolesData,
    createRole,
    updateRole,
    deleteRole,
    setRoleActive,
    resetStatus
}: RolesProps) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [formData, setFormData] = useState({ roleName: '', description: '', active: true });

    const [roles, setRoles] = useState<RoleType[]>([]);
    const [selectedRole, setSelectedRole] = useState<RoleType | null>(null);
    const [deactivateTarget, setDeactivateTarget] = useState<RoleType | null>(null);
    // Selected role re-fetched by id because it is not part of the current list view
    const detachedRoleRef = useRef<RoleType | null>(null);

    useEffect(() => {
        getRolesData();
    }, [getRolesData]);

    useEffect(() => {
        if (data && Array.isArray(data)) {
            setRoles(data);
        }
    }, [data]);

    // Keep selectedRole up to date when data array changes
    useEffect(() => {
        if (!selectedRole || !data || !Array.isArray(data)) return;
        const updatedSelected = data.find((r: RoleType) => r.id === selectedRole.id);
        if (updatedSelected) {
            if (updatedSelected !== selectedRole) setSelectedRole(updatedSelected);
            return;
        }
        if (detachedRoleRef.current === selectedRole) return;
        // Not in the current view (e.g. deactivated while viewing Active): GET /admin/roles/{id}
        // keeps the panel open with fresh data; a 404 means it was deleted, so deselect.
        let cancelled = false;
        fetchRoleByIdApi(selectedRole.id)
            .then((fresh) => {
                if (cancelled) return;
                if (fresh) {
                    detachedRoleRef.current = fresh as RoleType;
                    setSelectedRole(fresh as RoleType);
                } else {
                    setSelectedRole(null);
                }
            })
            .catch(() => {
                if (!cancelled) setSelectedRole(null);
            });
        return () => { cancelled = true; };
    }, [data, selectedRole]);

    useEffect(() => {
        if (status === types.CREATE_ROLE_SUCCESS) {
            toast.success('Role created successfully');
            resetStatus();
            handleCloseModal();
        } else if (status === types.UPDATE_ROLE_SUCCESS) {
            toast.success('Role updated successfully');
            resetStatus();
            handleCloseModal();
        } else if (status === types.DELETE_ROLE_SUCCESS) {
            toast.success('Role deleted successfully');
            resetStatus();
            setIsDeleteModalOpen(false);
            setDeleteId(null);
        }
    }, [status, resetStatus]);

    useEffect(() => {
        if (error) {
            toast.error(error);
        }
    }, [error]);

    // Filters handled in RolesSplitView
    const handleOpenModal = (role: RoleType | null = null) => {
        if (role) {
            setEditingId(role.id);
            setFormData({
                roleName: role.roleName,
                description: role.description,
                active: role.active,
            });
        } else {
            setEditingId(null);
            setFormData({ roleName: '', description: '', active: true });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({ roleName: '', description: '', active: true });
        setEditingId(null);
    };

    const handleFormSubmit = (submittedData: { roleName: string; description: string; active: boolean }) => {
        if (editingId) {
            const existingRole = roles.find(r => r.id === editingId);
            const payload = {
                ...submittedData,
                permissionLevel: existingRole?.permissionLevel || 0,
                systemRole: existingRole?.systemRole || false
            };
            updateRole(editingId, payload);
        } else {
            const payload = {
                ...submittedData,
                permissionLevel: 0,
                systemRole: true
            };
            createRole(payload);
        }
    };

    const changeRoleActive = async (role: RoleType, active: boolean) => {
        try {
            const updated = (await setRoleActive(role.id, active)) as Partial<RoleType> | null;
            toast.success(`Role ${role.roleName} ${active ? 'activated' : 'deactivated'}`);
            if (updated && selectedRole?.id === role.id) {
                setSelectedRole({ ...selectedRole, ...updated });
            }
            return true;
        } catch (e) {
            // Error toast comes from the thunk / global interceptor
            console.error('Failed to change role status', e);
            return false;
        }
    };

    /** Activation is immediate; deactivation asks for confirmation first. */
    const handleToggleActive = (role: RoleType, active: boolean) => {
        if (active === role.active) return;
        if (active) {
            changeRoleActive(role, true);
        } else {
            setDeactivateTarget(role);
        }
    };

    const handleConfirmDeactivate = async () => {
        if (!deactivateTarget) return;
        const ok = await changeRoleActive(deactivateTarget, false);
        if (ok) setDeactivateTarget(null);
    };

    const handleDeleteClick = (id: number) => {
        setDeleteId(id);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (deleteId) {
            deleteRole(deleteId);
        }
    };



    return (
        <div className="role-page-container w-full h-full flex flex-col">
            <RolesSplitView
                roles={roles}
                handleOpenModal={handleOpenModal}
                handleDeleteClick={handleDeleteClick}
                selectedRole={selectedRole}
                setSelectedRole={setSelectedRole}
                loading={loading}
                updateRole={updateRole}
                view={view}
                onViewChange={(next: RoleView) => getRolesData(next)}
                onToggleActive={handleToggleActive}
                togglingId={togglingId}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingId ? 'Edit Role' : 'Add Role'}
            >
                <RoleForm
                    initialData={editingId ? {
                        roleName: formData.roleName,
                        description: formData.description,
                        active: formData.active
                    } : undefined}
                    onSubmit={handleFormSubmit}
                    onCancel={handleCloseModal}
                    submitLabel={editingId ? 'Save Changes' : 'Create Role'}
                    isLoading={loading}
                    currentId={editingId}
                />
            </Modal>

            <Modal
                isOpen={!!deactivateTarget}
                onClose={() => togglingId == null && setDeactivateTarget(null)}
                title="Deactivate role"
                description={`Deactivate ${deactivateTarget?.roleName ?? 'this role'}? It can no longer be assigned to users until it is activated again.`}
                icon={PowerOff}
                variant="danger"
                className="sm:max-w-lg"
                footer={
                    <>
                        <button
                            onClick={() => setDeactivateTarget(null)}
                            disabled={togglingId != null}
                            className="flex-1 py-3 px-3 rounded-xl bg-slate-100 dark:bg-gray-800 text-[14px] font-bold text-slate-600 dark:text-slate-300 transition-all hover:bg-slate-200 dark:hover:bg-gray-700 active:scale-[0.98] disabled:opacity-60"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirmDeactivate}
                            disabled={togglingId != null}
                            className="flex-1 py-3 px-3 rounded-xl bg-red-600 text-[14px] font-bold text-white shadow-sm transition-all hover:bg-red-700 active:scale-[0.98] disabled:opacity-60"
                        >
                            {togglingId != null ? 'Deactivating...' : 'Deactivate'}
                        </button>
                    </>
                }
            />

            <DeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                itemType="Role"
                description="Are you sure you want to delete this role? This action cannot be undone."
            />
        </div>
    );
};

export default Roles;
