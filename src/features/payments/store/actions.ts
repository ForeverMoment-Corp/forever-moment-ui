import type { Dispatch } from '@reduxjs/toolkit';
import { apiErrorMessage } from '@/utils/serviceApi';
import * as types from './action-types';
import * as api from './api';
import type { PaymentFilters } from './api';

/** Loads one server page of payments. `filters` replaces the stored filters (page included). */
export const getPayments = (filters: PaymentFilters, isBackground: boolean = false) => async (dispatch: Dispatch) => {
    dispatch({ type: types.GET_PAYMENTS, payload: { filters, isBackground } });
    try {
        const page = await api.fetchPaymentsApi(filters);
        dispatch({ type: types.GET_PAYMENTS_SUCCESS, payload: page });
    } catch (error) {
        dispatch({
            type: types.GET_PAYMENTS_FAILURE,
            payload: apiErrorMessage(error, 'Failed to fetch payments'),
        });
    }
};

export const resetPaymentsStatus = () => ({
    type: types.RESET_STATUS,
});
