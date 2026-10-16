import toast from 'react-hot-toast';
import { apiErrorMessage } from '@/utils/serviceApi';
import * as types from './action-types';
import {
    fetchRolesData,
    createRoleApi,
    updateRoleApi,
    deleteRoleApi,
    setRoleActiveApi,
    fetchRoleUsersApi,
    normalizeRole,
    type RoleView,
} from './api';

/** Statuses the axios interceptor already toasts (or redirects on); everything else needs a local toast. */
const isGloballyHandled = (error: any) => {
    const status = error?.response?.status;
    return [401, 403, 404, 405, 409, 412, 413, 415].includes(status) || status >= 500;
};

/**
 * Loads the roles list. `view` picks the endpoint (all / active / system); when omitted the
 * view currently in the store is reused, so refreshes after create/update/delete keep the filter.
 */
export const getRolesData = (view?: RoleView, isBackground: boolean = false) => async (dispatch: any, getState: any) => {
    const activeView: RoleView = view ?? getState()?.roles?.view ?? 'all';
    if (view) {
        dispatch({ type: types.SET_ROLES_VIEW, payload: view });
    }
    if (!isBackground) {
        dispatch({ type: types.GET_ROLES_DATA });
    }
    try {
        const response = await fetchRolesData(activeView);
        const list = response.data?.response;
        dispatch({
            type: types.GET_ROLES_DATA_SUCCESS,
            payload: Array.isArray(list) ? list.map(normalizeRole) : list,
        });
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.GET_ROLES_DATA_FAILURE,
            payload: error.response?.data?.message || 'Failed to fetch roles',
        });
    }
};

export const createRole = (data: any) => async (dispatch: any) => {
    dispatch({ type: types.CREATE_ROLE });
    try {
        const response = await createRoleApi(data);
        dispatch({
            type: types.CREATE_ROLE_SUCCESS,
            payload: response.data,
        });
        dispatch(getRolesData());
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.CREATE_ROLE_FAILURE,
            payload: error.response?.data?.message || 'Failed to create role',
        });
        throw error;
    }
};

export const updateRole = (id: number, data: any) => async (dispatch: any) => {
    dispatch({ type: types.UPDATE_ROLE });
    try {
        const response = await updateRoleApi(id, data);
        dispatch({
            type: types.UPDATE_ROLE_SUCCESS,
            payload: response.data,
        });
        dispatch(getRolesData());
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.UPDATE_ROLE_FAILURE,
            payload: error.response?.data?.message || 'Failed to update role',
        });
        throw error;
    }
};

export const deleteRole = (id: number) => async (dispatch: any) => {
    dispatch({ type: types.DELETE_ROLE });
    try {
        const response = await deleteRoleApi(id);
        dispatch({
            type: types.DELETE_ROLE_SUCCESS,
            payload: id,
        });
        dispatch(getRolesData());
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.DELETE_ROLE_FAILURE,
            payload: error.response?.data?.message || 'Failed to delete role',
        });
        throw error;
    }
};

/** PATCH /admin/roles/{id}/activate | /deactivate, then a background refresh of the current view. */
export const setRoleActive = (id: number, active: boolean) => async (dispatch: any) => {
    dispatch({ type: types.TOGGLE_ROLE_ACTIVE, payload: id });
    try {
        const updated = await setRoleActiveApi(id, active);
        dispatch({
            type: types.TOGGLE_ROLE_ACTIVE_SUCCESS,
            payload: updated ?? { id, active },
        });
        dispatch(getRolesData(undefined, true));
        return updated;
    } catch (error: any) {
        const message = apiErrorMessage(error, `Failed to ${active ? 'activate' : 'deactivate'} role`);
        if (!isGloballyHandled(error)) toast.error(message);
        dispatch({ type: types.TOGGLE_ROLE_ACTIVE_FAILURE, payload: message });
        throw error;
    }
};

/** GET /admin/roles/{roleId}/users for the role open in the details panel. */
export const getRoleUsers = (roleId: number) => async (dispatch: any) => {
    dispatch({ type: types.GET_ROLE_USERS, payload: roleId });
    try {
        const users = await fetchRoleUsersApi(roleId);
        dispatch({ type: types.GET_ROLE_USERS_SUCCESS, payload: { roleId, users } });
        return users;
    } catch (error: any) {
        const message = apiErrorMessage(error, 'Failed to fetch users for this role');
        if (!isGloballyHandled(error)) toast.error(message);
        dispatch({ type: types.GET_ROLE_USERS_FAILURE, payload: { roleId, message } });
    }
};

export const resetStatus = () => ({
    type: types.RESET_STATUS
});
