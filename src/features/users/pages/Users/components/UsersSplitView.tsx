import { useCallback } from 'react';
import { UserX } from 'lucide-react';
import { UserDetails } from './UserDetails';
import { UserRolesTab } from './UserRolesTab';
import { UserBookingsTab } from './UserBookingsTab';
import { RowActions } from '@/components/common/RowActions';
import { cn } from '@/utils/cn';
import { CrudSplitViewLayout } from '@/components/common/CrudSplitViewLayout';
import { TABS, ITEM_ID_PREFIX } from '@/config/constants';
import type { UserType } from './Users';

// Extra detail tabs for this feature only
const USER_TABS = {
    ROLES: { id: 'roles', label: 'Roles' },
    BOOKINGS: { id: 'bookings', label: 'Bookings' },
};

// Super admin accounts are protected: no edit/delete from the users table.
const isSuperAdmin = (user: any, roles: any[]) => {
    const roleIds = user.roleIds && user.roleIds.length > 0 ? user.roleIds : (user.roleId != null ? [user.roleId] : []);
    const roleNames = [user.role, ...roleIds.map((id: number) => roles?.find((r: any) => r.id === id)?.roleName)];
    return roleNames.some((name) => typeof name === 'string' && name.toLowerCase().replace(/[\s_-]/g, '') === 'superadmin');
};

export const UsersSplitView = ({
    users,
    roles,
    handleOpenModal,
    handleDeleteClick,
    handleDeleteAccountClick,
    selectedUser,
    setSelectedUser,
    loading,
    updateUser
}: any) => {

    const columns = [
        {
            header: 'Name',
            accessorKey: 'fullName',
            className: 'w-[25%] min-w-[200px] px-3 text-left font-semibold text-slate-900 dark:text-white whitespace-nowrap',
            render: (u: any) => (
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "h-7 px-2 min-w-[32px] w-auto rounded-[6px] flex items-center gap-1.5 font-bold text-[11px] shrink-0",
                        "bg-[#f4f6f8] text-slate-500 border border-slate-200/60 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400"
                    )}>
                        <span className="text-[12px] leading-none">📝</span>
                        {`${ITEM_ID_PREFIX}-${u.id}`}
                    </div>
                    <span>{u.fullName}</span>
                </div>
            )
        },
        {
            header: 'Email',
            accessorKey: 'email',
            className: 'w-[25%] min-w-[200px] px-3 text-left text-slate-600 dark:text-slate-300',
        },
        {
            header: 'Phone',
            accessorKey: 'phoneNumber',
            className: 'w-[15%] min-w-[130px] px-3 text-left text-slate-600 dark:text-slate-300',
        },
        {
            header: 'Role',
            className: 'w-[15%] min-w-[100px] px-3 text-left',
            render: (user: any) => {
                const activeRoleIds = user.roleIds && user.roleIds.length > 0 ? user.roleIds : (user.roleId != null ? [user.roleId] : []);
                const roleNames = activeRoleIds.map((id: number) => roles?.find((r: any) => r.id === id)?.roleName).filter(Boolean).join(', ');
                const roleNameStr = roleNames || user.role || '-';
                return (
                    <span className='inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'>
                        {roleNameStr}
                    </span>
                );
            }
        },
        {
            header: 'Actions',
            preventRowClick: true,
            className: 'w-[10%] min-w-[120px] px-3 text-right',
            render: (u: any) => isSuperAdmin(u, roles) ? null : (
                <div onClick={(e) => e.stopPropagation()} className="flex justify-end gap-1.5">
                    {/* Edit + "Delete profile" (keeps the login) */}
                    <RowActions
                        onEdit={() => handleOpenModal(u)}
                        onDelete={() => handleDeleteClick(u.id)}
                    />
                    <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteAccountClick(u); }}
                        title="Delete account & login"
                        className="w-8 h-8 rounded-lg flex items-center justify-center border border-slate-200 dark:border-gray-700 bg-transparent text-slate-500 dark:text-slate-400 cursor-pointer transition-all hover:border-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:border-red-500 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                    >
                        <UserX size={14} />
                    </button>
                </div>
            )
        }
    ];

    const renderListItem = useCallback((u: UserType, isSelected: boolean) => {
        const uRoleIds = u.roleIds && u.roleIds.length > 0 ? u.roleIds : (u.roleId != null ? [u.roleId] : []);
        const uRoleNames = uRoleIds.map((id: number) => roles?.find((r: any) => r.id === id)?.roleName).filter(Boolean).join(', ');
        const uRoleNameStr = uRoleNames || u.role || '-';

        return (
            <div
                className={cn(
                    "flex items-center gap-3 p-3 mb-1 cursor-pointer transition-all duration-200 rounded-lg group",
                    isSelected
                        ? "bg-[var(--accent-light)]"
                        : "hover:bg-slate-50 dark:hover:bg-gray-800/50 transparent"
                )}
            >
                <div className={cn(
                    "absolute left-2 w-1 h-8 rounded-r-md transition-all duration-300",
                    isSelected ? "bg-[var(--accent)] opacity-100" : "opacity-0"
                )} />
                <div className={cn(
                    "h-7 px-2 min-w-[40px] w-auto rounded-[6px] flex items-center gap-1.5 font-bold text-[11px] shrink-0 ml-1",
                    "bg-[#f4f6f8] text-slate-500 border border-slate-200/60 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400"
                )}>
                    <span className="text-[12px] leading-none">📝</span>
                    {`${ITEM_ID_PREFIX}-${u.id}`}
                </div>
                <div className="flex-1 min-w-0">
                    <div className={cn(
                        "font-semibold text-[13.5px] truncate mb-0.5 transition-colors",
                        isSelected ? "text-[var(--accent)]" : "text-slate-900 dark:text-slate-100 group-hover:text-[var(--accent)]"
                    )}>{u.fullName}</div>
                    <div className="text-xs text-slate-400 dark:text-slate-500 truncate">{uRoleNameStr}</div>
                </div>
                <div className={cn(
                    "w-2 h-2 rounded-full shrink-0 shadow-sm",
                    u.status === 'Active' ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
                )} />
            </div>
        );
    }, [roles]);

    const renderDetailsPanel = useCallback((user: any, activeTab: string, dirtyState: any) => {
        if (activeTab === TABS.GENERAL.id) {
            const activeRoleIds = user?.roleIds && user.roleIds.length > 0 ? user.roleIds : (user?.roleId != null ? [user.roleId] : []);
            const roleNames = activeRoleIds.map((id: number) => roles?.find((r: any) => r.id === id)?.roleName).filter(Boolean).join(', ');
            const selectedRoleNameStr = roleNames || user?.role || '-';
            const isProtected = isSuperAdmin(user, roles);

            return (
                <UserDetails
                    user={{ ...user, role: selectedRoleNameStr, rolesData: roles }}
                    onEdit={() => handleOpenModal(user)}
                    updateUser={updateUser}
                    onDirtyChange={dirtyState.handleDirtyChange}
                    onDeleteProfile={isProtected ? undefined : () => handleDeleteClick(user.id)}
                    onDeleteAccount={isProtected ? undefined : () => handleDeleteAccountClick(user)}
                />
            );
        }
        if (activeTab === USER_TABS.ROLES.id) {
            return <UserRolesTab userId={user.id} />;
        }
        if (activeTab === USER_TABS.BOOKINGS.id) {
            return <UserBookingsTab key={user.id} userId={user.id} />;
        }
        return null;
    }, [handleOpenModal, handleDeleteClick, handleDeleteAccountClick, updateUser, roles]);

    const customFilter = useCallback((u: UserType, activeFilters: Record<string, string[]>) => {
        let matchStatus = true;
        if (activeFilters.status && activeFilters.status.length > 0) {
            matchStatus = u.status ? activeFilters.status.includes(u.status) : false;
        }

        let matchRole = true;
        if (activeFilters.role && activeFilters.role.length > 0) {
            matchRole = u.role ? activeFilters.role.includes(u.role) : false;
        }

        return matchStatus && matchRole;
    }, []);

    const customSearch = useCallback((u: UserType, search: string) => {
        return Boolean(u.fullName && u.fullName.toLowerCase().includes(search.toLowerCase()) || u.email && u.email.toLowerCase().includes(search.toLowerCase()));
    }, []);

    return (
        <CrudSplitViewLayout
            data={users || []}
            loading={loading}
            resourceName="User"
            selectedItem={selectedUser}
            onSelectItem={setSelectedUser}
            columns={columns}
            keyExtractor={(item: any) => item.id}
            renderListItem={renderListItem as any}
            tabs={[
                { id: TABS.GENERAL.id, label: TABS.GENERAL.labelShort },
                USER_TABS.ROLES,
                USER_TABS.BOOKINGS,
            ]}
            renderDetailsPanel={renderDetailsPanel}
            filterConfig={[
                {
                    id: 'role',
                    name: 'Role',
                    options: [
                        { id: '1', label: 'Admin', value: 'Admin' },
                        { id: '2', label: 'Manager', value: 'Manager' },
                        { id: '3', label: 'User', value: 'User' },
                    ]
                },
                {
                    id: 'status',
                    name: 'Status',
                    options: [
                        { id: '1', label: 'Active', value: 'Active' },
                        { id: '2', label: 'Inactive', value: 'Inactive' },
                    ]
                }
            ]}
            customFilter={customFilter as any}
            customSearch={customSearch as any}
            onAdd={() => handleOpenModal()}
        />
    );
};
