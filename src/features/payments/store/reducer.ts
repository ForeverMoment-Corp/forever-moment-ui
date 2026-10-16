import type { UnknownAction } from '@reduxjs/toolkit';
import * as types from './action-types';
import type { PageResult } from '@/utils/serviceApi';
import type { Payment, PaymentFilters } from './api';

export const PAYMENTS_PAGE_SIZE = 20;

export const DEFAULT_PAYMENT_FILTERS: PaymentFilters = {
    status: [],
    page: 0,
    size: PAYMENTS_PAGE_SIZE,
    sort: 'createdAt,desc',
};

interface PaymentsState {
    /** Payments on the current server page. */
    data: Payment[];
    page: number;
    totalPages: number;
    totalElements: number;
    filters: PaymentFilters;
    loading: boolean;
    error: string | null;
    status: string;
}

type PaymentsAction =
    | { type: typeof types.GET_PAYMENTS; payload: { filters: PaymentFilters; isBackground: boolean } }
    | { type: typeof types.GET_PAYMENTS_SUCCESS; payload: PageResult<Payment> }
    | { type: typeof types.GET_PAYMENTS_FAILURE; payload: string }
    | { type: typeof types.RESET_STATUS };

const initialState: PaymentsState = {
    data: [],
    page: 0,
    totalPages: 0,
    totalElements: 0,
    filters: DEFAULT_PAYMENT_FILTERS,
    loading: false,
    error: null,
    status: 'IDLE',
};

export const paymentReducer = (state = initialState, incoming: UnknownAction): PaymentsState => {
    const action = incoming as PaymentsAction;
    switch (action.type) {
        case types.GET_PAYMENTS:
            return {
                ...state,
                filters: action.payload.filters,
                loading: !action.payload.isBackground,
                error: null,
            };
        case types.GET_PAYMENTS_SUCCESS:
            return {
                ...state,
                loading: false,
                data: action.payload.content,
                page: action.payload.page,
                totalPages: action.payload.totalPages,
                totalElements: action.payload.totalElements,
            };
        case types.GET_PAYMENTS_FAILURE:
            return { ...state, loading: false, error: action.payload };
        case types.RESET_STATUS:
            return { ...state, status: 'IDLE', error: null };
        default:
            return state;
    }
};
