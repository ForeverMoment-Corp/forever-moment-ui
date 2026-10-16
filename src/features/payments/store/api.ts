import axios from '@/utils/Http';
import { serviceConfig, toIsoDate, toPageResult, unwrapResponse, type PageResult } from '@/utils/serviceApi';

/** Payment endpoints live on the payment service (`/api/payment`), not the platform API. */

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

export const PAYMENT_STATUSES: PaymentStatus[] = ['PENDING', 'SUCCESS', 'FAILED'];

/** PaymentResponse from moment-forever-payment. */
export interface Payment {
    id: number;
    bookingId: string;
    provider?: string | null;
    providerSessionId?: string | null;
    paymentUrl?: string | null;
    transactionId?: string | null;
    correlationId?: string | null;
    amount: number;
    currency?: string | null;
    status: PaymentStatus | string;
    createdAt?: string | null;
    updatedAt?: string | null;
}

export interface PaymentFilters {
    status?: PaymentStatus[];
    provider?: string;
    bookingId?: string;
    currency?: string;
    /** ISO-8601 local date-time bounds on createdAt. */
    from?: string;
    to?: string;
    minAmount?: number;
    maxAmount?: number;
    page?: number;
    size?: number;
    /** `<field>,<asc|desc>`; createdAt, updatedAt, amount, status, provider, bookingId. */
    sort?: string;
}

/** Outbox rows (OutgoingPaymentOutbox / PaymentOutbox). */
export interface OutboxEvent {
    id: number;
    bookingId?: string | null;
    eventType?: string | null;
    eventId?: string | null;
    producer?: string | null;
    status?: string | null;
    payload?: string | null;
    version?: number | null;
    retryCount?: number | null;
    createdAt?: string | null;
    updatedAt?: string | null;
}

export const normalizePayment = (raw: any): Payment => ({
    ...(raw || {}),
    id: Number(raw?.id),
    bookingId: String(raw?.bookingId ?? ''),
    amount: Number(raw?.amount) || 0,
    status: String(raw?.status || 'PENDING').toUpperCase(),
    createdAt: toIsoDate(raw?.createdAt),
    updatedAt: toIsoDate(raw?.updatedAt),
});

const normalizeOutbox = (raw: any): OutboxEvent => ({
    ...(raw || {}),
    id: Number(raw?.id),
    createdAt: toIsoDate(raw?.createdAt),
    updatedAt: toIsoDate(raw?.updatedAt),
});

export const hasPaymentFilters = (f: PaymentFilters) =>
    !!(f.status?.length || f.provider || f.bookingId || f.currency || f.from || f.to || f.minAmount != null || f.maxAmount != null);

/**
 * GET /admin/payments (no filters) or GET /admin/payments/filter (any filter set).
 * Both return a Spring page of PaymentResponse.
 */
export const fetchPaymentsApi = async (filters: PaymentFilters = {}): Promise<PageResult<Payment>> => {
    const params = new URLSearchParams();
    params.append('page', String(filters.page ?? 0));
    params.append('size', String(filters.size ?? 20));
    params.append('sort', filters.sort || 'createdAt,desc');

    if (!hasPaymentFilters(filters)) {
        const response = await axios.get('/admin/payments', serviceConfig('payment', { params }));
        return toPageResult(response.data, normalizePayment);
    }

    filters.status?.forEach((s) => params.append('status', s));
    if (filters.provider) params.append('provider', filters.provider);
    if (filters.bookingId) params.append('bookingId', filters.bookingId);
    if (filters.currency) params.append('currency', filters.currency);
    if (filters.from) params.append('from', filters.from);
    if (filters.to) params.append('to', filters.to);
    if (filters.minAmount != null) params.append('minAmount', String(filters.minAmount));
    if (filters.maxAmount != null) params.append('maxAmount', String(filters.maxAmount));
    const response = await axios.get('/admin/payments/filter', serviceConfig('payment', { params }));
    return toPageResult(response.data, normalizePayment);
};

/** GET /admin/payments/{id} — a single payment. */
export const fetchPaymentByIdApi = async (id: number): Promise<Payment> => {
    const response = await axios.get(`/admin/payments/${id}`, serviceConfig('payment'));
    return normalizePayment(unwrapResponse(response.data));
};

/** GET /admin/payments/booking/{bookingId} — every attempt for a booking, newest first. */
export const fetchPaymentsByBookingApi = async (bookingId: string): Promise<Payment[]> => {
    const response = await axios.get(`/admin/payments/booking/${encodeURIComponent(bookingId)}`, serviceConfig('payment'));
    const list = unwrapResponse<any[]>(response.data);
    return (Array.isArray(list) ? list : []).map(normalizePayment);
};

/** GET /admin/bookings/{bookingId}/status on the payment service — payment-side status map. */
export const fetchBookingPaymentStatusApi = async (bookingId: string): Promise<Record<string, any>> => {
    const response = await axios.get(`/admin/bookings/${encodeURIComponent(bookingId)}/status`, serviceConfig('payment'));
    return unwrapResponse<Record<string, any>>(response.data) || {};
};

/** GET /admin/outbox/outgoing?status&page&size&sort — events the payment service publishes. */
export const fetchOutgoingOutboxApi = async (status?: string, page = 0, size = 20): Promise<PageResult<OutboxEvent>> => {
    const params: Record<string, any> = { page, size, sort: 'createdAt,desc' };
    if (status) params.status = status;
    const response = await axios.get('/admin/outbox/outgoing', serviceConfig('payment', { params }));
    return toPageResult(response.data, normalizeOutbox);
};

/** GET /admin/outbox/incoming?status&page&size&sort — events the payment service consumed. */
export const fetchIncomingOutboxApi = async (status?: string, page = 0, size = 20): Promise<PageResult<OutboxEvent>> => {
    const params: Record<string, any> = { page, size, sort: 'createdAt,desc' };
    if (status) params.status = status;
    const response = await axios.get('/admin/outbox/incoming', serviceConfig('payment', { params }));
    return toPageResult(response.data, normalizeOutbox);
};

/** GET /admin/health on the payment service — a string map (status, service, ...). */
export const fetchPaymentHealthApi = async (): Promise<Record<string, string>> => {
    const response = await axios.get('/admin/health', serviceConfig('payment'));
    return unwrapResponse<Record<string, string>>(response.data) || {};
};
