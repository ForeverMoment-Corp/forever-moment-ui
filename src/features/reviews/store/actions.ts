import * as types from './action-types';
import * as api from './api';
import type { Review, ReviewFilters, ReviewPayload, ReviewStatus } from './api';
import { apiErrorMessage } from '@/utils/serviceApi';

export const getReviews = (filters: ReviewFilters = {}, isBackground: boolean = false) => async (dispatch: any) => {
    if (!isBackground) {
        dispatch({ type: types.GET_REVIEWS });
    }
    try {
        const reviews = await api.fetchReviewsApi(filters);
        dispatch({ type: types.GET_REVIEWS_SUCCESS, payload: reviews });
    } catch (error: any) {
        dispatch({ type: types.GET_REVIEWS_FAILURE, payload: apiErrorMessage(error, 'Failed to fetch reviews') });
    }
};

/** Loads the latest copy of one review and patches it into the list. */
export const getReviewById = (id: number) => async (dispatch: any): Promise<Review | null> => {
    try {
        const review = await api.fetchReviewByIdApi(id);
        if (review) {
            dispatch({ type: types.GET_REVIEW_BY_ID_SUCCESS, payload: review });
        }
        return review;
    } catch (error: any) {
        dispatch({ type: types.GET_REVIEWS_FAILURE, payload: apiErrorMessage(error, 'Failed to load review') });
        throw error;
    }
};

/** Experiences for the filter and the form select; failures are non-fatal. */
export const getReviewExperiences = () => async (dispatch: any) => {
    try {
        const experiences = await api.fetchReviewExperiencesApi();
        dispatch({ type: types.GET_REVIEW_EXPERIENCES_SUCCESS, payload: experiences });
    } catch (error) {
        console.error('Failed to load experiences for reviews', error);
    }
};

export const createReview = (payload: ReviewPayload) => async (dispatch: any) => {
    dispatch({ type: types.SAVE_REVIEW });
    try {
        const review = await api.createReviewApi(payload);
        dispatch({ type: types.SAVE_REVIEW_SUCCESS, payload: review });
        return review;
    } catch (error: any) {
        dispatch({ type: types.SAVE_REVIEW_FAILURE, payload: apiErrorMessage(error, 'Failed to create review') });
        throw error;
    }
};

export const updateReview = (id: number, payload: ReviewPayload) => async (dispatch: any) => {
    dispatch({ type: types.SAVE_REVIEW });
    try {
        const review = await api.updateReviewApi(id, payload);
        dispatch({ type: types.SAVE_REVIEW_SUCCESS, payload: review });
        return review;
    } catch (error: any) {
        dispatch({ type: types.SAVE_REVIEW_FAILURE, payload: apiErrorMessage(error, 'Failed to update review') });
        throw error;
    }
};

const moderate = (id: number, status: ReviewStatus, call: (id: number) => Promise<Review | null>, fallback: string) =>
    async (dispatch: any) => {
        dispatch({ type: types.MODERATE_REVIEW, payload: id });
        try {
            const review = await call(id);
            // Patch in place; if the endpoint returns no review body, just flip the status locally
            dispatch({ type: types.MODERATE_REVIEW_SUCCESS, payload: review ?? { id, status } });
            return review;
        } catch (error: any) {
            dispatch({ type: types.MODERATE_REVIEW_FAILURE, payload: apiErrorMessage(error, fallback) });
            throw error;
        }
    };

export const approveReview = (id: number) => moderate(id, 'APPROVED', api.approveReviewApi, 'Failed to approve review');

export const rejectReview = (id: number) => moderate(id, 'REJECTED', api.rejectReviewApi, 'Failed to reject review');

export const deleteReview = (id: number) => async (dispatch: any) => {
    dispatch({ type: types.DELETE_REVIEW });
    try {
        await api.deleteReviewApi(id);
        dispatch({ type: types.DELETE_REVIEW_SUCCESS, payload: id });
    } catch (error: any) {
        dispatch({ type: types.DELETE_REVIEW_FAILURE, payload: apiErrorMessage(error, 'Failed to delete review') });
        throw error;
    }
};

export const resetReviewsStatus = () => ({
    type: types.RESET_STATUS,
});
