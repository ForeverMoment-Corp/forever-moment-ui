import axios from '@/utils/Http';
import { toIsoDate, unwrapResponse } from '@/utils/serviceApi';

/** Server-side list views: GET /admin/roles, /admin/roles/active, /admin/roles/system. */
export type RoleView = 'all' | 'active' | 'system';

const ROLE_VIEW_PATHS: Record<RoleView, string> = {
    all: '/admin/roles',
    active: '/admin/roles/active',
    system: '/admin/roles/system',
};

export const fetchRolesData = async (view: RoleView = 'all') => {
    return await axios.get(ROLE_VIEW_PATHS[view] ?? ROLE_VIEW_PATHS.all);
};

export const createRoleApi = async (data: any) => {
    return await axios.post('/admin/roles', data);
};

export const updateRoleApi = async (id: number, data: any) => {
    return await axios.put(`/admin/roles/${id}`, data);
};

export const deleteRoleApi = async (id: number) => {
    return await axios.delete(`/admin/roles/${id}`);
};

/**
 * RoleResponseDto. Jackson names the flags `active` / `systemRole` (from `getActive()` /
 * `getSystemRole()`); `isActive` / `isSystemRole` are accepted in case the serialisation changes.
 */
export const normalizeRole = (raw: any) => ({
    ...raw,
    id: Number(raw?.id),
    roleName: raw?.roleName ?? raw?.name ?? '',
    description: raw?.description ?? '',
    permissionLevel: raw?.permissionLevel ?? undefined,
    active: Boolean(raw?.active ?? raw?.isActive ?? true),
    systemRole: Boolean(raw?.systemRole ?? raw?.isSystemRole ?? false),
});

/**
 * GET /admin/roles/{id}. Resolves to null on 404 (role deleted) without the interceptor's toast,
 * via `validateStatus`.
 */
export const fetchRoleByIdApi = async (id: number) => {
    const response = await axios.get(`/admin/roles/${id}`, {
        validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
    });
    if (response.status === 404) return null;
    const data = unwrapResponse<any>(response.data);
    return data && typeof data === 'object' && data.id != null ? normalizeRole(data) : null;
};

/** PATCH /admin/roles/{id}/activate or /deactivate — returns the updated role. */
export const setRoleActiveApi = async (id: number, active: boolean) => {
    const response = await axios.patch(`/admin/roles/${id}/${active ? 'activate' : 'deactivate'}`);
    // NotAllowedCustomException (e.g. SUPER_ADMIN) comes back as HTTP 203 with an error envelope
    if (response.status === 203) {
        const error = new Error(response.data?.msg || response.data?.message || 'This role cannot be modified');
        Object.assign(error, { response });
        throw error;
    }
    const data = unwrapResponse<any>(response.data);
    return data && typeof data === 'object' ? normalizeRole(data) : null;
};

/**
 * GET /admin/roles/name/{name} (case-insensitive on the backend). A 404 means the name is free.
 * `validateStatus` lets 404 resolve instead of reject, so the global interceptor doesn't toast it.
 * Returns the matching role, or null when the name is available.
 */
export const fetchRoleByNameApi = async (name: string) => {
    const response = await axios.get(`/admin/roles/name/${encodeURIComponent(name)}`, {
        validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
    });
    if (response.status === 404) return null;
    const data = unwrapResponse<any>(response.data);
    return data && typeof data === 'object' && data.id != null ? normalizeRole(data) : null;
};

/** True when another role (not `excludeId`) already uses `name`. */
export const isRoleNameTakenApi = async (name: string, excludeId?: number | null) => {
    const match = await fetchRoleByNameApi(name.trim());
    return !!match && match.id !== excludeId;
};

/** The backend refuses to activate/deactivate SUPER_ADMIN. */
export const isProtectedRole = (role: { roleName?: string } | null | undefined) =>
    (role?.roleName || '').toLowerCase().replace(/[\s_-]/g, '') === 'superadmin';

/** AuthUserResponseDto from GET /admin/roles/{roleId}/users. */
export interface RoleUser {
    id: number;
    username: string;
    enabled: boolean;
    accountNonExpired: boolean;
    accountNonLocked: boolean;
    credentialsNonExpired: boolean;
    externalUserId: number | null;
    createdAt: string | null;
    roles: string[];
}

const normalizeRoleUser = (raw: any): RoleUser => ({
    id: Number(raw?.id),
    username: raw?.username ?? '',
    enabled: Boolean(raw?.enabled ?? raw?.isEnabled ?? false),
    accountNonExpired: Boolean(raw?.accountNonExpired ?? true),
    accountNonLocked: Boolean(raw?.accountNonLocked ?? true),
    credentialsNonExpired: Boolean(raw?.credentialsNonExpired ?? true),
    externalUserId: raw?.externalUserId ?? null,
    createdAt: toIsoDate(raw?.createdAt),
    roles: Array.isArray(raw?.roles) ? raw.roles.map((r: any) => (typeof r === 'string' ? r : r?.roleName ?? r?.name ?? String(r))) : [],
});

/** GET /admin/roles/{roleId}/users — auth accounts holding the role. */
export const fetchRoleUsersApi = async (roleId: number): Promise<RoleUser[]> => {
    const response = await axios.get(`/admin/roles/${roleId}/users`);
    const data = unwrapResponse<any>(response.data);
    return Array.isArray(data) ? data.map(normalizeRoleUser) : [];
};
