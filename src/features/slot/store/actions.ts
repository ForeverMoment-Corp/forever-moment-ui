import type { Dispatch } from 'redux';
import * as types from './action-types';
import * as api from './api';
import toast from 'react-hot-toast';

export const getSlotData = () => async (dispatch: Dispatch) => {
    dispatch({ type: types.GET_SLOT_DATA });
    try {
        const response = await api.fetchSlotData();
        dispatch({
            type: types.GET_SLOT_DATA_SUCCESS,
            payload: response?.data?.response || [],
        });
    } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to fetch time slots';
        dispatch({
            type: 'FAILURE',
            payload: message,
        });
        toast.error(message);
    }
};

export const createSlot = (data: any) => async (dispatch: Dispatch) => {
    dispatch({ type: types.CREATE_SLOT });
    try {
        await api.createSlot(data);
        dispatch({ type: types.CREATE_SLOT_SUCCESS });
        // Refresh data after successful creation
        await (getSlotData() as any)(dispatch);
    } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to create time slot';
        dispatch({
            type: 'FAILURE',
            payload: message,
        });
        toast.error(message);
    }
};

export const updateSlot = (id: number, data: any) => async (dispatch: Dispatch) => {
    dispatch({ type: types.UPDATE_SLOT });
    try {
        await api.updateSlot(id, data);
        dispatch({ type: types.UPDATE_SLOT_SUCCESS });
        // Refresh data after successful update
        await (getSlotData() as any)(dispatch);
    } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to update time slot';
        dispatch({
            type: 'FAILURE',
            payload: message,
        });
        toast.error(message);
    }
};

export const deleteSlot = (id: number) => async (dispatch: Dispatch) => {
    dispatch({ type: types.DELETE_SLOT });
    try {
        await api.deleteSlot(id);
        dispatch({ type: types.DELETE_SLOT_SUCCESS });
        // Refresh data after successful deletion
        await (getSlotData() as any)(dispatch);
    } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to delete time slot';
        dispatch({
            type: 'FAILURE',
            payload: message,
        });
        toast.error(message);
    }
};

export const resetStatus = () => (dispatch: Dispatch) => {
    dispatch({ type: types.RESET_SLOT_STATUS });
};

/** Statuses the axios interceptor already toasts globally; avoid a duplicate toast for them. */
const GLOBALLY_TOASTED = [404, 405, 409, 413, 415];
const toastUnlessGlobal = (error: any, fallback: string) => {
    const status = error?.response?.status;
    if (status && (GLOBALLY_TOASTED.includes(status) || status >= 500)) return;
    toast.error(error?.response?.data?.msg || error?.response?.data?.message || fallback);
};

/** Only the latest search / time-range request may write its result (debounced typing can overlap). */
let filterSeq = 0;

const asList = (response: any) => {
    const rows = response?.data?.response ?? response?.data;
    return Array.isArray(rows) ? rows : [];
};

/** PATCH /admin/timeslots/{id}/toggle — the reducer flips isActive locally (no body comes back). */
export const toggleSlotActive = (id: number) => async (dispatch: Dispatch) => {
    dispatch({ type: types.TOGGLE_SLOT, payload: id });
    try {
        const response = await api.toggleSlotActiveApi(id);
        dispatch({ type: types.TOGGLE_SLOT_SUCCESS, payload: id });
        toast.success('Time Slot status updated');
        return response.data;
    } catch (error: any) {
        dispatch({ type: types.TOGGLE_SLOT_FAILURE, payload: error?.response?.data?.message || 'Failed to toggle time slot' });
        toastUnlessGlobal(error, 'Failed to toggle time slot');
        throw error;
    }
};

/** GET /admin/timeslots/search?label= — result replaces the visible list until cleared. */
export const searchSlots = (label: string) => async (dispatch: Dispatch) => {
    const seq = ++filterSeq;
    dispatch({ type: types.FILTER_SLOTS });
    try {
        const response = await api.searchSlotsApi(label);
        const list = asList(response);
        if (seq !== filterSeq) return list;
        dispatch({ type: types.FILTER_SLOTS_SUCCESS, payload: list });
        return list;
    } catch (error: any) {
        if (seq !== filterSeq) return [];
        dispatch({ type: types.FILTER_SLOTS_FAILURE, payload: error?.response?.data?.message || 'Failed to search time slots' });
        toastUnlessGlobal(error, 'Failed to search time slots');
        return [];
    }
};

/** GET /admin/timeslots/time-range — times are "HH:mm". */
export const getSlotsByTimeRange = (startTime: string, endTime: string) => async (dispatch: Dispatch) => {
    const seq = ++filterSeq;
    dispatch({ type: types.FILTER_SLOTS });
    try {
        const response = await api.fetchSlotsByTimeRangeApi(startTime, endTime);
        const list = asList(response);
        if (seq !== filterSeq) return list;
        dispatch({ type: types.FILTER_SLOTS_SUCCESS, payload: list });
        return list;
    } catch (error: any) {
        if (seq !== filterSeq) return [];
        dispatch({ type: types.FILTER_SLOTS_FAILURE, payload: error?.response?.data?.message || 'Failed to filter time slots' });
        toastUnlessGlobal(error, 'Failed to filter time slots');
        return [];
    }
};

export const clearSlotFilter = () => {
    filterSeq++; // drop any in-flight filter response
    return { type: types.CLEAR_SLOT_FILTER };
};

/** PATCH /admin/reorder {id, newPosition} (1-based, same contract as category/location reorder). */
export const reorderSlot = (data: { id: number; newPosition: number }) => async (dispatch: Dispatch) => {
    dispatch({ type: types.REORDER_SLOT });
    try {
        const response = await api.reorderSlotApi(data);
        dispatch({ type: types.REORDER_SLOT_SUCCESS });
        await (getSlotData() as any)(dispatch);
        return response.data;
    } catch (error: any) {
        dispatch({ type: types.REORDER_SLOT_FAILURE, payload: error?.response?.data?.message || 'Failed to reorder time slot' });
        toastUnlessGlobal(error, 'Failed to reorder time slot');
        throw error;
    }
};
