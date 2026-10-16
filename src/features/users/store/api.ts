import axios from '@/utils/Http';
import { toIsoDate, unwrapResponse } from '@/utils/serviceApi';

export const fetchUsersData = async () => {
    return await axios.get('/admin/user/profiles');
};

export const createUserApi = async (data: any) => {
    return await axios.post('/admin/user/create', data);
};

export const deleteUserApi = async (id: number) => {
    return await axios.delete(`/admin/user/profile/${id}`);
};

export const updateUserApi = async (id: number, data: any) => {
    return await axios.put(`/admin/user/profile/${id}`, data);
};

/**
 * Role assigned to a user (RoleResponseDto). Jackson derives `active` / `systemRole` from the
 * `getActive()` / `getSystemRole()` accessors, but `isActive` / `isSystemRole` are accepted too.
 */
export interface UserRole {
    id: number;
    roleName: string;
    description: string | null;
    permissionLevel: number | null;
    active: boolean;
    systemRole: boolean;
    createdAt: string | null;
    userCount: number | null;
}

export const normalizeUserRole = (raw: any): UserRole => ({
    id: Number(raw?.id),
    roleName: raw?.roleName ?? raw?.name ?? '',
    description: raw?.description ?? null,
    permissionLevel: raw?.permissionLevel ?? null,
    active: Boolean(raw?.active ?? raw?.isActive ?? true),
    systemRole: Boolean(raw?.systemRole ?? raw?.isSystemRole ?? false),
    createdAt: toIsoDate(raw?.createdAt),
    userCount: raw?.userCount ?? null,
});

/** GET /admin/user/{userId}/roles — userId is the application user (profile) id, i.e. `UserType.id`. */
export const fetchUserRolesApi = async (userId: number): Promise<UserRole[]> => {
    const response = await axios.get(`/admin/user/${userId}/roles`);
    const data = unwrapResponse<any>(response.data);
    return Array.isArray(data) ? data.map(normalizeUserRole) : [];
};

/** POST /admin/user/deleteAccount?userId= — deletes the profile AND the linked login (auth user). */
export const deleteAccountApi = async (userId: number) => {
    return await axios.post('/admin/user/deleteAccount', null, { params: { userId } });
};
