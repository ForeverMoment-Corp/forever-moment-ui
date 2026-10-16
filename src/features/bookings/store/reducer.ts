import type { UnknownAction } from '@reduxjs/toolkit';
import * as types from './action-types';
import type { PageResult } from '@/utils/serviceApi';
import type { Booking, BookingFilters } from './api';

export const BOOKINGS_PAGE_SIZE = 20;

export const DEFAULT_BOOKING_FILTERS: BookingFilters = {
    status: [],
    page: 0,
    size: BOOKINGS_PAGE_SIZE,
    sort: 'createdAt,desc',
};

interface BookingsState {
    /** Bookings on the current server page. */
    data: Booking[];
    page: number;
    totalPages: number;
    totalElements: number;
    filters: BookingFilters;
    loading: boolean;
    cancelling: boolean;
    error: string | null;
    status: string;
}

type BookingsAction =
    | { type: typeof types.GET_BOOKINGS; payload: { filters: BookingFilters; isBackground: boolean } }
    | { type: typeof types.GET_BOOKINGS_SUCCESS; payload: PageResult<Booking> }
    | { type: typeof types.GET_BOOKINGS_FAILURE | typeof types.CANCEL_BOOKING_FAILURE; payload: string }
    | { type: typeof types.CANCEL_BOOKING | typeof types.CANCEL_BOOKING_SUCCESS | typeof types.RESET_STATUS; payload?: unknown };

const initialState: BookingsState = {
    data: [],
    page: 0,
    totalPages: 0,
    totalElements: 0,
    filters: DEFAULT_BOOKING_FILTERS,
    loading: false,
    cancelling: false,
    error: null,
    status: 'IDLE',
};

export const bookingsReducer = (state = initialState, incoming: UnknownAction): BookingsState => {
    const action = incoming as BookingsAction;
    switch (action.type) {
        case types.GET_BOOKINGS:
            return {
                ...state,
                filters: action.payload.filters,
                loading: !action.payload.isBackground,
                error: null,
            };
        case types.GET_BOOKINGS_SUCCESS:
            return {
                ...state,
                loading: false,
                data: action.payload.content,
                page: action.payload.page,
                totalPages: action.payload.totalPages,
                totalElements: action.payload.totalElements,
            };
        case types.GET_BOOKINGS_FAILURE:
            return { ...state, loading: false, error: action.payload };

        case types.CANCEL_BOOKING:
            return { ...state, cancelling: true, error: null };
        case types.CANCEL_BOOKING_SUCCESS:
            return { ...state, cancelling: false };
        case types.CANCEL_BOOKING_FAILURE:
            return { ...state, cancelling: false, error: action.payload };

        case types.RESET_STATUS:
            return { ...state, status: 'IDLE', error: null };
        default:
            return state;
    }
};
