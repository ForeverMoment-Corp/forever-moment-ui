import * as types from './action-types';
import type { Review, ReviewExperienceOption } from './api';

interface ReviewsState {
    data: Review[];
    experiences: ReviewExperienceOption[];
    loading: boolean;
    saving: boolean;
    /** id of the review currently being approved/rejected */
    moderatingId: number | null;
    error: string | null;
    status: string;
}

const initialState: ReviewsState = {
    data: [],
    experiences: [],
    loading: false,
    saving: false,
    moderatingId: null,
    error: null,
    status: 'IDLE',
};

const upsert = (list: Review[], review: Review | null | undefined) => {
    if (!review) return list;
    return list.some(r => r.id === review.id)
        ? list.map(r => (r.id === review.id ? review : r))
        : [review, ...list];
};

export const reviewReducer = (state = initialState, action: any): ReviewsState => {
    switch (action.type) {
        case types.GET_REVIEWS:
            return { ...state, loading: true, error: null };
        case types.GET_REVIEWS_SUCCESS:
            return { ...state, loading: false, data: action.payload };
        case types.GET_REVIEWS_FAILURE:
            return { ...state, loading: false, error: action.payload };

        case types.GET_REVIEW_BY_ID_SUCCESS:
            return { ...state, data: state.data.map(r => (r.id === action.payload.id ? action.payload : r)) };

        case types.GET_REVIEW_EXPERIENCES_SUCCESS:
            return { ...state, experiences: action.payload };

        case types.SAVE_REVIEW:
            return { ...state, saving: true, error: null };
        case types.SAVE_REVIEW_SUCCESS:
            return { ...state, saving: false, data: upsert(state.data, action.payload) };
        case types.SAVE_REVIEW_FAILURE:
            return { ...state, saving: false, error: action.payload };

        case types.MODERATE_REVIEW:
            return { ...state, moderatingId: action.payload, error: null };
        case types.MODERATE_REVIEW_SUCCESS:
            return {
                ...state,
                moderatingId: null,
                data: state.data.map(r => (r.id === action.payload.id ? { ...r, ...action.payload } : r)),
            };
        case types.MODERATE_REVIEW_FAILURE:
            return { ...state, moderatingId: null, error: action.payload };

        case types.DELETE_REVIEW:
            return { ...state, saving: true, error: null };
        case types.DELETE_REVIEW_SUCCESS:
            return { ...state, saving: false, data: state.data.filter(r => r.id !== action.payload) };
        case types.DELETE_REVIEW_FAILURE:
            return { ...state, saving: false, error: action.payload };

        case types.RESET_STATUS:
            return { ...state, status: 'IDLE', error: null };
        default:
            return state;
    }
};
