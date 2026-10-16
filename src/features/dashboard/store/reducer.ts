import type { UnknownAction } from '@reduxjs/toolkit';
import * as types from './action-types';
import type { BookingMetrics } from './api';

interface DashboardState {
    metrics: BookingMetrics | null;
    loading: boolean;
    error: string | null;
}

type DashboardAction =
    | { type: typeof types.GET_BOOKING_METRICS }
    | { type: typeof types.GET_BOOKING_METRICS_SUCCESS; payload: BookingMetrics }
    | { type: typeof types.GET_BOOKING_METRICS_FAILURE; payload: string };

const initialState: DashboardState = {
    metrics: null,
    loading: false,
    error: null,
};

export const dashboardReducer = (state = initialState, incoming: UnknownAction): DashboardState => {
    const action = incoming as DashboardAction;
    switch (action.type) {
        case types.GET_BOOKING_METRICS:
            return { ...state, loading: true, error: null };
        case types.GET_BOOKING_METRICS_SUCCESS:
            return { ...state, loading: false, metrics: action.payload };
        case types.GET_BOOKING_METRICS_FAILURE:
            return { ...state, loading: false, metrics: null, error: action.payload };
        default:
            return state;
    }
};
