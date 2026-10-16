import type { Dispatch } from '@reduxjs/toolkit';
import { apiErrorMessage } from '@/utils/serviceApi';
import * as types from './action-types';
import * as api from './api';

/** GET /admin/bookings/metrics — `from`/`to` are ISO local date-times; omit both for all time. */
export const getBookingMetrics = (from?: string, to?: string) => async (dispatch: Dispatch) => {
    dispatch({ type: types.GET_BOOKING_METRICS });
    try {
        const metrics = await api.fetchBookingMetricsApi(from, to);
        dispatch({ type: types.GET_BOOKING_METRICS_SUCCESS, payload: metrics });
    } catch (error) {
        dispatch({
            type: types.GET_BOOKING_METRICS_FAILURE,
            payload: apiErrorMessage(error, 'Failed to load booking metrics'),
        });
    }
};
