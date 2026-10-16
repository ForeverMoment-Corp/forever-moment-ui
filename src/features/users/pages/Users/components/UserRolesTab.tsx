import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RefreshCw, ShieldOff } from 'lucide-react';
import type { RootState } from '@/store/store';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SectionLabel } from '@/components/common/DetailsLayout';
import { Skeleton } from '@/components/common/Skeleton';
import { getUserRoles } from '@/features/users/store/actions';
import type { UserRole } from '@/features/users/store/api';

/** "Roles" tab: GET /admin/user/{userId}/roles for the selected profile. */
export const UserRolesTab = ({ userId }: { userId: number }) => {
    const dispatch = useDispatch<any>();
    const userRoles = useSelector((state: RootState) => state.user.userRoles);

    useEffect(() => {
        dispatch(getUserRoles(userId));
    }, [dispatch, userId]);

    const isCurrent = userRoles.userId === userId;
    const loading = !isCurrent || userRoles.loading;
    const roles: UserRole[] = isCurrent ? userRoles.data : [];

    return (
        <div className="pb-6">
            <div className="flex items-center justify-between">
                <SectionLabel>Assigned roles{!loading ? ` (${roles.length})` : ''}</SectionLabel>
                <button
                    onClick={() => dispatch(getUserRoles(userId))}
                    disabled={loading}
                    title="Refresh"
                    className="w-7 h-7 rounded-lg flex items-center justify-center border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-500 hover:text-[var(--accent)] hover:border-[var(--accent)] transition-all disabled:opacity-50"
                >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                </button>
            </div>

            {loading ? (
                <div className="space-y-2">
                    {[0, 1].map(i => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
                </div>
            ) : userRoles.error ? (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-[13px] text-red-700 dark:border-red-900/40 dark:bg-red-900/10 dark:text-red-400">
                    {userRoles.error}
                </div>
            ) : roles.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400 dark:text-slate-500">
                    <ShieldOff size={28} className="mb-2" />
                    <div className="text-[13px]">This user has no roles assigned.</div>
                </div>
            ) : (
                <div className="space-y-2">
                    {roles.map(role => (
                        <div
                            key={role.id}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-900"
                        >
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-[13.5px] text-slate-900 dark:text-white">{role.roleName}</span>
                                <StatusBadge isActive={role.active} />
                                {role.systemRole && <StatusBadge status="System" variant="info" />}
                                {role.permissionLevel != null && (
                                    <span className="ml-auto text-[11px] text-slate-500 dark:text-slate-400">
                                        Permission level <span className="font-semibold text-slate-700 dark:text-slate-200">{role.permissionLevel}</span>
                                    </span>
                                )}
                            </div>
                            <div className="mt-1 text-[12.5px] text-slate-500 dark:text-slate-400">
                                {role.description || <span className="italic">No description</span>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
