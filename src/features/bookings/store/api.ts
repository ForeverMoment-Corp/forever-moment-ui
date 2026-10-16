import axios from '@/utils/Http';
import { serviceConfig, toIsoDate, toPageResult, unwrapResponse, type PageResult } from '@/utils/serviceApi';

/** Booking endpoints live on the booking service (`/api/booking`), not the platform API. */

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'FAILED' | 'CANCELLED';

export const BOOKING_STATUSES: BookingStatus[] = ['PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED'];

export interface BookingAddon {
    id?: number;
    addonMapperId?: number;
    addonName: string;
    effectivePrice: number;
    free?: boolean;
}

/** BookingResponse from forever-moment-booking. */
export interface Booking {
    bookingId: string;
    bookingDate: string | null;
    userId?: number | null;
    userEmail?: string | null;
    userFullName?: string | null;
    username?: string | null;
    experienceId?: number | null;
    experienceName?: string | null;
    experienceSlug?: string | null;
    locationId?: number | null;
    locationName?: string | null;
    timeSlotMapperId?: number | null;
    timeSlotId?: number | null;
    timeSlotLabel?: string | null;
    startTime?: string | null;
    endTime?: string | null;
    guestCount: number;
    status: BookingStatus | string;
    resolvedPricePerPerson?: number | null;
    pricingLevel?: string | null;
    totalAmount?: number | null;
    addonsTotal?: number | null;
    grandTotal: number;
    pincode?: string | null;
    failureReason?: string | null;
    cancelReason?: string | null;
    requestedAt?: string | null;
    confirmedAt?: string | null;
    cancelledAt?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    addons: BookingAddon[];
}

/** BookingTimelineEntry from GET /admin/bookings/{bookingId}/events. */
export interface BookingTimelineEntry {
    status: string;
    label?: string | null;
    occurredAt: string | null;
    reason?: string | null;
}

/** BookingMetricsResponse from GET /admin/bookings/metrics. */
export interface BookingMetrics {
    from?: string | null;
    to?: string | null;
    total: number;
    pending: number;
    confirmed: number;
    failed: number;
    cancelled: number;
    conversionRatePercent: number;
    averageConfirmedBookingValue: number;
}

export interface BookingFilters {
    status?: BookingStatus[];
    locationId?: number;
    customerId?: number;
    /** ISO-8601 local date-time bounds on createdAt. */
    from?: string;
    to?: string;
    page?: number;
    size?: number;
    /** `<field>,<asc|desc>`; createdAt, updatedAt, bookingDate, confirmedAt, grandTotal, status. */
    sort?: string;
}

const num = (value: unknown) => Number(value) || 0;

export const normalizeBooking = (raw: any): Booking => ({
    ...(raw || {}),
    bookingId: String(raw?.bookingId ?? ''),
    bookingDate: toIsoDate(raw?.bookingDate),
    guestCount: num(raw?.guestCount),
    status: String(raw?.status || 'PENDING').toUpperCase(),
    resolvedPricePerPerson: raw?.resolvedPricePerPerson == null ? null : num(raw.resolvedPricePerPerson),
    totalAmount: raw?.totalAmount == null ? null : num(raw.totalAmount),
    addonsTotal: raw?.addonsTotal == null ? null : num(raw.addonsTotal),
    grandTotal: num(raw?.grandTotal),
    requestedAt: toIsoDate(raw?.requestedAt),
    confirmedAt: toIsoDate(raw?.confirmedAt),
    cancelledAt: toIsoDate(raw?.cancelledAt),
    createdAt: toIsoDate(raw?.createdAt),
    updatedAt: toIsoDate(raw?.updatedAt),
    addons: Array.isArray(raw?.addons)
        ? raw.addons.map((a: any) => ({ ...a, addonName: String(a?.addonName || 'Add-on'), effectivePrice: num(a?.effectivePrice) }))
        : [],
});

const bookingParams = (filters: BookingFilters) => {
    const params = new URLSearchParams();
    filters.status?.forEach((s) => params.append('status', s));
    if (filters.locationId) params.append('locationId', String(filters.locationId));
    if (filters.customerId) params.append('customerId', String(filters.customerId));
    if (filters.from) params.append('from', filters.from);
    if (filters.to) params.append('to', filters.to);
    params.append('page', String(filters.page ?? 0));
    params.append('size', String(filters.size ?? 20));
    params.append('sort', filters.sort || 'createdAt,desc');
    return params;
};

/** GET /admin/bookings — paginated, filterable list for the bookings grid. */
export const fetchBookingsApi = async (filters: BookingFilters = {}): Promise<PageResult<Booking>> => {
    const response = await axios.get('/admin/bookings', serviceConfig('booking', { params: bookingParams(filters) }));
    return toPageResult(response.data, normalizeBooking);
};

/** GET /admin/bookings/{bookingId} — full booking detail. */
export const fetchBookingByIdApi = async (bookingId: string): Promise<Booking> => {
    const response = await axios.get(`/admin/bookings/${encodeURIComponent(bookingId)}`, serviceConfig('booking'));
    return normalizeBooking(unwrapResponse(response.data));
};

/** GET /admin/bookings/{bookingId}/events — status timeline, oldest first. */
export const fetchBookingEventsApi = async (bookingId: string): Promise<BookingTimelineEntry[]> => {
    const response = await axios.get(`/admin/bookings/${encodeURIComponent(bookingId)}/events`, serviceConfig('booking'));
    const list = unwrapResponse<any[]>(response.data);
    return (Array.isArray(list) ? list : []).map((e: any) => ({
        ...e,
        status: String(e?.status || ''),
        occurredAt: toIsoDate(e?.occurredAt),
    }));
};

/** PUT /admin/bookings/{bookingId}/cancel?reason= — cancels a PENDING or CONFIRMED booking. */
export const cancelBookingApi = async (bookingId: string, reason?: string) => {
    const response = await axios.put(
        `/admin/bookings/${encodeURIComponent(bookingId)}/cancel`,
        null,
        serviceConfig('booking', { params: reason ? { reason } : undefined })
    );
    return unwrapResponse(response.data);
};

/** GET /admin/bookings/user/{userId} — a user's bookings, newest first. */
export const fetchUserBookingsApi = async (userId: number, page = 0, size = 10): Promise<PageResult<Booking>> => {
    const response = await axios.get(`/admin/bookings/user/${userId}`, serviceConfig('booking', { params: { page, size } }));
    return toPageResult(response.data, normalizeBooking);
};

/** GET /admin/bookings/metrics?from&to — dashboard KPIs (all-time when both are omitted). */
export const fetchBookingMetricsApi = async (from?: string, to?: string): Promise<BookingMetrics> => {
    const params: Record<string, string> = {};
    if (from) params.from = from;
    if (to) params.to = to;
    const response = await axios.get('/admin/bookings/metrics', serviceConfig('booking', { params }));
    const raw = unwrapResponse<any>(response.data) || {};
    return {
        ...raw,
        total: num(raw.total),
        pending: num(raw.pending),
        confirmed: num(raw.confirmed),
        failed: num(raw.failed),
        cancelled: num(raw.cancelled),
        conversionRatePercent: num(raw.conversionRatePercent),
        averageConfirmedBookingValue: num(raw.averageConfirmedBookingValue),
    };
};

/** POST /admin/email/ping?to= — raw SMTP test email. Returns the service's status map. */
export const sendTestEmailApi = async (to: string) => {
    const response = await axios.post('/admin/email/ping', null, serviceConfig('booking', { params: { to } }));
    return unwrapResponse<Record<string, string>>(response.data);
};

/** POST /admin/email/booking-ping?to= — booking-confirmed template with a dummy booking. */
export const sendTestBookingEmailApi = async (to: string) => {
    const response = await axios.post('/admin/email/booking-ping', null, serviceConfig('booking', { params: { to } }));
    return unwrapResponse<Record<string, string>>(response.data);
};
