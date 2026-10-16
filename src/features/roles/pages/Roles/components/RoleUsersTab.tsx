import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RefreshCw, UserRound, UsersRound } from 'lucide-react';
import type { RootState } from '@/store/store';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SectionLabel } from '@/components/common/DetailsLayout';
import { Skeleton } from '@/components/common/Skeleton';
import { dateFormatTo } from '@/utils/date';
import { getRoleUsers } from '@/features/roles/store/actions';
import type { RoleUser } from '@/features/roles/store/api';

/** "Users" tab: GET /admin/roles/{roleId}/users — login accounts (auth users) holding the role. */
export const RoleUsersTab = ({ roleId }: { roleId: number }) => {
    const dispatch = useDispatch<any>();
    const roleUsers = useSelector((state: RootState) => state.roles.roleUsers);

    useEffect(() => {
        dispatch(getRoleUsers(roleId));
    }, [dispatch, roleId]);

    const isCurrent = roleUsers.roleId === roleId;
    const loading = !isCurrent || roleUsers.loading;
    const users: RoleUser[] = isCurrent ? roleUsers.data : [];

    return (
        <div className="pb-6">
            <div className="flex items-center justify-between">
                <SectionLabel>Accounts with this role{!loading ? ` (${users.length})` : ''}</SectionLabel>
                <button
                    onClick={() => dispatch(getRoleUsers(roleId))}
                    disabled={loading}
                    title="Refresh"
                    className="w-7 h-7 rounded-lg flex items-center justify-center border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-500 hover:text-[var(--accent)] hover:border-[var(--accent)] transition-all disabled:opacity-50"
                >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                </button>
            </div>

            {loading ? (
                <div className="space-y-2">
                    {[0, 1, 2].map(i => <Skeleton key={i} className="h-[60px] w-full rounded-lg" />)}
                </div>
            ) : roleUsers.error ? (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-[13px] text-red-700 dark:border-red-900/40 dark:bg-red-900/10 dark:text-red-400">
                    {roleUsers.error}
                </div>
            ) : users.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400 dark:text-slate-500">
                    <UsersRound size={28} className="mb-2" />
                    <div className="text-[13px]">No accounts hold this role.</div>
                </div>
            ) : (
                <div className="space-y-2">
                    {users.map(u => (
                        <div
                            key={u.id}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-900"
                        >
                            <div className="flex items-center gap-2 flex-wrap">
                                <UserRound size={14} className="text-slate-400 shrink-0" />
                                <span className="font-semibold text-[13.5px] text-slate-900 dark:text-white truncate">{u.username || `Account #${u.id}`}</span>
                                <div className="ml-auto flex items-center gap-1.5">
                                    <StatusBadge status={u.enabled ? 'Enabled' : 'Disabled'} variant={u.enabled ? 'success' : 'neutral'} />
                                    {!u.accountNonLocked && <StatusBadge status="Locked" variant="error" />}
                                    {!u.accountNonExpired && <StatusBadge status="Expired" variant="warning" />}
                                </div>
                            </div>
                            <div className="mt-1.5 flex items-center gap-2 flex-wrap text-[12px] text-slate-500 dark:text-slate-400">
                                <span>Created {u.createdAt ? dateFormatTo(u.createdAt, 'dd MMM yyyy, hh:mm a') : '-'}</span>
                                {u.roles.length > 0 && <span className="text-slate-300 dark:text-slate-600">·</span>}
                                {u.roles.map(name => (
                                    <span
                                        key={name}
                                        className="inline-flex px-2 py-0.5 text-[11px] font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                    >
                                        {name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
