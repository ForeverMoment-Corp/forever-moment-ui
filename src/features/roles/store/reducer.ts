import * as types from './action-types';
import type { RoleUser, RoleView } from './api';

const initialState = {
    data: null,
    loading: false,
    error: null,
    status: 'IDLE',
    // Which list endpoint is loaded: GET /admin/roles | /admin/roles/active | /admin/roles/system
    view: 'all' as RoleView,
    // Id of the role whose activate/deactivate PATCH is in flight
    togglingId: null as number | null,
    // Accounts holding the role open in the details panel (GET /admin/roles/{roleId}/users)
    roleUsers: {
        roleId: null as number | null,
        data: [] as RoleUser[],
        loading: false,
        error: null as string | null,
    },
};

export const roleReducer = (state = initialState, action: any) => {
    switch (action.type) {
        case types.GET_ROLES_DATA:
            return { ...state, loading: true };
        case types.GET_ROLES_DATA_SUCCESS:
            return { ...state, loading: false, data: action.payload };
        case types.GET_ROLES_DATA_FAILURE:
            return { ...state, loading: false, error: action.payload };

        case types.CREATE_ROLE:
            return { ...state, loading: true, status: types.CREATE_ROLE, error: null };
        case types.UPDATE_ROLE:
            return { ...state, loading: true, status: types.UPDATE_ROLE, error: null };
        case types.DELETE_ROLE:
            return { ...state, loading: true, status: types.DELETE_ROLE, error: null };

        case types.CREATE_ROLE_SUCCESS:
            return { ...state, loading: false, status: types.CREATE_ROLE_SUCCESS };
        case types.UPDATE_ROLE_SUCCESS:
            return { ...state, loading: false, status: types.UPDATE_ROLE_SUCCESS };
        case types.DELETE_ROLE_SUCCESS:
            return { ...state, loading: false, status: types.DELETE_ROLE_SUCCESS };

        case types.CREATE_ROLE_FAILURE:
        case types.UPDATE_ROLE_FAILURE:
        case types.DELETE_ROLE_FAILURE:
            return { ...state, loading: false, status: 'FAILURE', error: action.payload };

        case types.SET_ROLES_VIEW:
            return { ...state, view: action.payload };

        case types.TOGGLE_ROLE_ACTIVE:
            return { ...state, togglingId: action.payload };
        case types.TOGGLE_ROLE_ACTIVE_SUCCESS:
            return {
                ...state,
                togglingId: null,
                data: Array.isArray(state.data)
                    ? (state.data as any[]).map((r: any) => (r.id === action.payload.id ? { ...r, ...action.payload } : r))
                    : state.data,
            };
        case types.TOGGLE_ROLE_ACTIVE_FAILURE:
            // Not stored in `error`: the thunk/interceptor already toasted it
            return { ...state, togglingId: null };

        case types.GET_ROLE_USERS:
            return {
                ...state,
                roleUsers: {
                    roleId: action.payload,
                    data: state.roleUsers.roleId === action.payload ? state.roleUsers.data : [],
                    loading: true,
                    error: null,
                },
            };
        case types.GET_ROLE_USERS_SUCCESS:
            if (action.payload.roleId !== state.roleUsers.roleId) return state;
            return { ...state, roleUsers: { ...state.roleUsers, data: action.payload.users, loading: false, error: null } };
        case types.GET_ROLE_USERS_FAILURE:
            if (action.payload.roleId !== state.roleUsers.roleId) return state;
            return { ...state, roleUsers: { ...state.roleUsers, data: [], loading: false, error: action.payload.message } };

        case types.RESET_STATUS:
            return { ...state, status: 'IDLE', error: null };

        default:
            return state;
    }
};
