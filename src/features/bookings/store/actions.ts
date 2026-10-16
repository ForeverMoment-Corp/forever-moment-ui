import type { Dispatch } from '@reduxjs/toolkit';
import { apiErrorMessage } from '@/utils/serviceApi';
import * as types from './action-types';
import * as api from './api';
import type { BookingFilters } from './api';

/** Loads one server page of bookings. `filters` replaces the stored filters (page included). */
export const getBookings = (filters: BookingFilters, isBackground: boolean = false) => async (dispatch: Dispatch) => {
    dispatch({ type: types.GET_BOOKINGS, payload: { filters, isBackground } });
    try {
        const page = await api.fetchBookingsApi(filters);
        dispatch({ type: types.GET_BOOKINGS_SUCCESS, payload: page });
    } catch (error) {
        dispatch({
            type: types.GET_BOOKINGS_FAILURE,
            payload: apiErrorMessage(error, 'Failed to fetch bookings'),
        });
    }
};

export const cancelBooking = (bookingId: string, reason?: string) => async (dispatch: Dispatch) => {
    dispatch({ type: types.CANCEL_BOOKING });
    try {
        const response = await api.cancelBookingApi(bookingId, reason);
        dispatch({ type: types.CANCEL_BOOKING_SUCCESS, payload: response });
        return response;
    } catch (error) {
        dispatch({
            type: types.CANCEL_BOOKING_FAILURE,
            payload: apiErrorMessage(error, 'Failed to cancel booking'),
        });
        throw error;
    }
};

export const resetBookingsStatus = () => ({
    type: types.RESET_STATUS,
});
