import * as types from './action-types';
import type { UserRole } from './api';

const initialState = {
    data: null,
    loading: false,
    error: null,
    status: 'IDLE',
    // Roles of the user open in the details panel (GET /admin/user/{userId}/roles)
    userRoles: {
        userId: null as number | null,
        data: [] as UserRole[],
        loading: false,
        error: null as string | null,
    },
};

export const userReducer = (state = initialState, action: any) => {
    switch (action.type) {
        case types.GET_USERS_DATA:
            return { ...state, loading: true };
        case types.GET_USERS_DATA_SUCCESS:
            return { ...state, loading: false, data: action.payload };
        case types.GET_USERS_DATA_FAILURE:
            return { ...state, loading: false, error: action.payload };

        case types.CREATE_USER:
            return { ...state, loading: true, status: types.CREATE_USER, error: null };
        case types.CREATE_USER_SUCCESS:
            return { ...state, loading: false, status: types.CREATE_USER_SUCCESS };
        case types.CREATE_USER_FAILURE:
            return { ...state, loading: false, status: 'FAILURE', error: action.payload };

        case types.DELETE_USER:
            return { ...state, loading: true, status: types.DELETE_USER, error: null };
        case types.DELETE_USER_SUCCESS:
            return { ...state, loading: false, status: types.DELETE_USER_SUCCESS };
        case types.DELETE_USER_FAILURE:
            return { ...state, loading: false, status: 'FAILURE', error: action.payload };

        case types.UPDATE_USER:
            return { ...state, loading: true, status: types.UPDATE_USER, error: null };
        case types.UPDATE_USER_SUCCESS:
            return { ...state, loading: false, status: types.UPDATE_USER_SUCCESS };
        case types.UPDATE_USER_FAILURE:
            return { ...state, loading: false, status: 'FAILURE', error: action.payload };

        case types.DELETE_ACCOUNT:
            return { ...state, loading: true, status: types.DELETE_ACCOUNT, error: null };
        case types.DELETE_ACCOUNT_SUCCESS:
            return { ...state, loading: false, status: types.DELETE_ACCOUNT_SUCCESS };
        case types.DELETE_ACCOUNT_FAILURE:
            return { ...state, loading: false, status: 'FAILURE', error: action.payload };

        case types.GET_USER_ROLES:
            return {
                ...state,
                userRoles: {
                    userId: action.payload,
                    // Keep rows only while reloading the same user
                    data: state.userRoles.userId === action.payload ? state.userRoles.data : [],
                    loading: true,
                    error: null,
                },
            };
        case types.GET_USER_ROLES_SUCCESS:
            if (action.payload.userId !== state.userRoles.userId) return state;
            return { ...state, userRoles: { ...state.userRoles, data: action.payload.roles, loading: false, error: null } };
        case types.GET_USER_ROLES_FAILURE:
            if (action.payload.userId !== state.userRoles.userId) return state;
            return { ...state, userRoles: { ...state.userRoles, data: [], loading: false, error: action.payload.message } };

        case types.RESET_STATUS:
            return { ...state, status: 'IDLE', error: null };

        default:
            return state;
    }
};
