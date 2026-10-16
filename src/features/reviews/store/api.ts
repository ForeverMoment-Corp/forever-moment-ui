import axios from '@/utils/Http';
import { toIsoDate, toPageResult, unwrapResponse } from '@/utils/serviceApi';
import { fetchExperienceData } from '@/features/experience/store/api';

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Review {
    id: number;
    experienceId: number | null;
    experienceName?: string | null;
    rating: number;
    title: string;
    comment: string;
    reviewerName: string;
    reviewerEmail?: string | null;
    status: ReviewStatus;
    userId?: number | null;
    createdAt: string | null;
    updatedAt?: string | null;
}

/** Body of POST /admin/reviews and PUT /admin/reviews/{id} (ReviewAdminRequestDto). */
export interface ReviewPayload {
    experienceId: number;
    rating: number;
    title?: string;
    comment?: string;
    reviewerName: string;
    reviewerEmail?: string;
}

export interface ReviewFilters {
    experienceId?: number | null;
    /** undefined = all, false = pending (not yet approved), true = approved */
    approved?: boolean;
}

export interface ReviewExperienceOption {
    id: number;
    name: string;
}

const firstString = (...values: unknown[]) => {
    for (const v of values) {
        if (typeof v === 'string' && v.trim() !== '') return v;
    }
    return '';
};

const toBool = (v: unknown) => v === true || v === 'true' || v === 1;

/**
 * The review response DTO is not in the backend source we have (the deployed API is newer),
 * so the shape is normalised defensively:
 * - approval comes from `status` ('PENDING' | 'APPROVED' | 'REJECTED') when present, otherwise
 *   from a boolean `approved` / `isApproved` (plus `rejected` / `isRejected` if sent);
 * - experience from `experienceId`/`experienceName` or a nested `experience {id, name}`;
 * - reviewer from `reviewerName`/`reviewerEmail`, falling back to `userName`/`name`/`user.*`;
 * - dates from `createdAt`/`createdOn` (ISO string or Jackson LocalDateTime array).
 */
export const normalizeReview = (raw: any): Review => {
    const statusRaw = String(raw?.status ?? raw?.reviewStatus ?? '').toUpperCase();
    let status: ReviewStatus;
    if (statusRaw === 'PENDING' || statusRaw === 'APPROVED' || statusRaw === 'REJECTED') {
        status = statusRaw;
    } else if (toBool(raw?.rejected) || toBool(raw?.isRejected)) {
        status = 'REJECTED';
    } else if (toBool(raw?.approved) || toBool(raw?.isApproved)) {
        status = 'APPROVED';
    } else {
        status = 'PENDING';
    }

    const experienceId = raw?.experienceId ?? raw?.experience?.id;
    const userId = raw?.userId ?? raw?.user?.id;
    const rating = Math.round(Number(raw?.rating) || 0);

    return {
        id: Number(raw?.id),
        experienceId: experienceId != null && experienceId !== '' ? Number(experienceId) : null,
        experienceName: firstString(raw?.experienceName, raw?.experienceTitle, raw?.experience?.name) || null,
        rating: Math.min(5, Math.max(0, rating)),
        title: firstString(raw?.title),
        comment: firstString(raw?.comment, raw?.content, raw?.body),
        reviewerName: firstString(raw?.reviewerName, raw?.userName, raw?.name, raw?.user?.name),
        reviewerEmail: firstString(raw?.reviewerEmail, raw?.userEmail, raw?.email, raw?.user?.email) || null,
        status,
        userId: userId != null && userId !== '' ? Number(userId) : null,
        createdAt: toIsoDate(raw?.createdAt ?? raw?.createdOn),
        updatedAt: toIsoDate(raw?.updatedAt ?? raw?.updatedOn),
    };
};

/** The single-item endpoints may return the review or something else (e.g. a message); only accept objects with an id. */
const toReviewOrNull = (body: any): Review | null => {
    const data = unwrapResponse<any>(body);
    return data && typeof data === 'object' && !Array.isArray(data) && data.id != null ? normalizeReview(data) : null;
};

/** GET /admin/reviews?experienceId=&approved= — all reviews including unapproved. */
export const fetchReviewsApi = async (filters: ReviewFilters = {}): Promise<Review[]> => {
    const params: Record<string, any> = {};
    if (filters.experienceId) params.experienceId = filters.experienceId;
    if (filters.approved !== undefined) params.approved = filters.approved;
    const response = await axios.get('/admin/reviews', { params });
    // Handles both a plain list and a Spring page inside the envelope
    return toPageResult(response.data, normalizeReview).content;
};

/** GET /admin/reviews/{id} */
export const fetchReviewByIdApi = async (id: number): Promise<Review | null> => {
    const response = await axios.get(`/admin/reviews/${id}`);
    return toReviewOrNull(response.data);
};

/** POST /admin/reviews — seeded review, goes live immediately. */
export const createReviewApi = async (payload: ReviewPayload): Promise<Review | null> => {
    const response = await axios.post('/admin/reviews', payload);
    return toReviewOrNull(response.data);
};

/** PUT /admin/reviews/{id} */
export const updateReviewApi = async (id: number, payload: ReviewPayload): Promise<Review | null> => {
    const response = await axios.put(`/admin/reviews/${id}`, payload);
    return toReviewOrNull(response.data);
};

/** PATCH /admin/reviews/{id}/approve */
export const approveReviewApi = async (id: number): Promise<Review | null> => {
    const response = await axios.patch(`/admin/reviews/${id}/approve`);
    return toReviewOrNull(response.data);
};

/** PATCH /admin/reviews/{id}/reject — hides the review without deleting it. */
export const rejectReviewApi = async (id: number): Promise<Review | null> => {
    const response = await axios.patch(`/admin/reviews/${id}/reject`);
    return toReviewOrNull(response.data);
};

/** DELETE /admin/reviews/{id} — soft delete. */
export const deleteReviewApi = async (id: number) => {
    return await axios.delete(`/admin/reviews/${id}`);
};

/** GET /admin/experiences, reduced to id + name for the experience filter / form select. */
export const fetchReviewExperiencesApi = async (): Promise<ReviewExperienceOption[]> => {
    const response = await fetchExperienceData();
    const data = unwrapResponse<any>(response.data);
    const list: any[] = Array.isArray(data) ? data : Array.isArray(data?.content) ? data.content : [];
    return list
        .filter(e => e && e.id != null)
        .map(e => ({ id: Number(e.id), name: firstString(e.name, e.title) || `Experience #${e.id}` }))
        .sort((a, b) => a.name.localeCompare(b.name));
};
