import toast from 'react-hot-toast';
import { apiErrorMessage } from '@/utils/serviceApi';
import * as types from './action-types';
import { createUserApi, fetchUsersData, deleteUserApi, updateUserApi, fetchUserRolesApi, deleteAccountApi } from './api';

/** Statuses the axios interceptor already toasts (or redirects on); everything else needs a local toast. */
const isGloballyHandled = (error: any) => {
    const status = error?.response?.status;
    return [401, 403, 404, 405, 409, 412, 413, 415].includes(status) || status >= 500;
};

export const getUsersData = (isBackground: boolean = false) => async (dispatch: any) => {
    if (!isBackground) {
        dispatch({ type: types.GET_USERS_DATA });
    }
    try {
        const response = await fetchUsersData();
        dispatch({
            type: types.GET_USERS_DATA_SUCCESS,
            payload: response.data.response,
        });
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.GET_USERS_DATA_FAILURE,
            payload: error.response?.data?.message || 'Failed to fetch users',
        });
    }
};

export const createUser = (data: any) => async (dispatch: any) => {
    dispatch({ type: types.CREATE_USER });
    try {
        const response = await createUserApi(data);
        dispatch({
            type: types.CREATE_USER_SUCCESS,
            payload: response.data,
        });
        dispatch(getUsersData());
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.CREATE_USER_FAILURE,
            payload: error.response?.data?.message || 'Failed to create user',
        });
        throw error;
    }
};

export const deleteUser = (id: number) => async (dispatch: any) => {
    dispatch({ type: types.DELETE_USER });
    try {
        const response = await deleteUserApi(id);
        dispatch({
            type: types.DELETE_USER_SUCCESS,
            payload: id,
        });
        dispatch(getUsersData());
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.DELETE_USER_FAILURE,
            payload: error.response?.data?.message || 'Failed to delete user',
        });
        throw error;
    }
};

export const updateUser = (id: number, data: any) => async (dispatch: any) => {
    dispatch({ type: types.UPDATE_USER });
    try {
        const response = await updateUserApi(id, data);
        dispatch({
            type: types.UPDATE_USER_SUCCESS,
            payload: response.data,
        });
        dispatch(getUsersData());
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.UPDATE_USER_FAILURE,
            payload: error.response?.data?.message || 'Failed to update user',
        });
        throw error;
    }
};

/** Deletes the profile AND the login account (POST /admin/user/deleteAccount?userId=). */
export const deleteAccount = (id: number) => async (dispatch: any) => {
    dispatch({ type: types.DELETE_ACCOUNT });
    try {
        const response = await deleteAccountApi(id);
        dispatch({
            type: types.DELETE_ACCOUNT_SUCCESS,
            payload: id,
        });
        dispatch(getUsersData(true));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.DELETE_ACCOUNT_FAILURE,
            payload: apiErrorMessage(error, 'Failed to delete account'),
        });
        throw error;
    }
};

/** Roles assigned to a user (GET /admin/user/{userId}/roles); kept separate from `error` so it doesn't toast twice. */
export const getUserRoles = (userId: number) => async (dispatch: any) => {
    dispatch({ type: types.GET_USER_ROLES, payload: userId });
    try {
        const roles = await fetchUserRolesApi(userId);
        dispatch({ type: types.GET_USER_ROLES_SUCCESS, payload: { userId, roles } });
        return roles;
    } catch (error: any) {
        const message = apiErrorMessage(error, 'Failed to fetch user roles');
        if (!isGloballyHandled(error)) toast.error(message);
        dispatch({ type: types.GET_USER_ROLES_FAILURE, payload: { userId, message } });
    }
};

export const resetStatus = () => ({
    type: types.RESET_STATUS
});
