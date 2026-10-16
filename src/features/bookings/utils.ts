import toast from 'react-hot-toast';
import { apiErrorMessage } from '@/utils/serviceApi';
import { dateFormatTo } from '@/utils/date';

export type BadgeVariant = 'success' | 'error' | 'warning' | 'info' | 'neutral';

const BOOKING_VARIANTS: Record<string, BadgeVariant> = {
    PENDING: 'warning',
    CONFIRMED: 'success',
    FAILED: 'error',
    CANCELLED: 'neutral',
};

export const bookingStatusVariant = (status?: string | null): BadgeVariant =>
    BOOKING_VARIANTS[String(status || '').toUpperCase()] ?? 'info';

export const isCancellable = (status?: string | null) => status === 'PENDING' || status === 'CONFIRMED';

export const formatDateTime = (date?: string | null) => (date ? dateFormatTo(date, 'dd MMM yyyy, hh:mm a') : '-');

/** `yyyy-MM-dd` is parsed as a local date so the calendar day never shifts with the timezone. */
export const formatDay = (date?: string | null) => {
    if (!date) return '-';
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    return dateFormatTo(m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : date, 'dd MMM yyyy');
};

/** LocalTime arrives as `HH:mm[:ss]` or `[H, m, s?]`. */
const formatTime = (value: unknown) => {
    if (Array.isArray(value) && value.length >= 2) {
        return `${String(value[0]).padStart(2, '0')}:${String(value[1]).padStart(2, '0')}`;
    }
    return typeof value === 'string' && value ? value.slice(0, 5) : '';
};

export const slotLabel = (booking: { timeSlotLabel?: string | null; startTime?: unknown; endTime?: unknown }) => {
    const range = [formatTime(booking.startTime), formatTime(booking.endTime)].filter(Boolean).join(' – ');
    if (booking.timeSlotLabel && range) return `${booking.timeSlotLabel} (${range})`;
    return booking.timeSlotLabel || range || '';
};

export const formatMoney = (value?: number | null) => (value == null ? '-' : `₹${Number(value).toLocaleString()}`);

/** HTTP statuses for which the axios interceptor already shows a global toast. */
const globallyToasted = (status?: number) =>
    !!status && ([401, 403, 404, 405, 409, 412, 413, 415].includes(status) || status >= 500);

/** Toasts the backend message unless the interceptor already did. */
export const notifyError = (error: unknown, fallback: string) => {
    if (!globallyToasted((error as { response?: { status?: number } } | null)?.response?.status)) {
        toast.error(apiErrorMessage(error, fallback));
    }
};
