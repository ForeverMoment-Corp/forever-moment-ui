import type { BadgeVariant } from '@/features/bookings/utils';

const PAYMENT_VARIANTS: Record<string, BadgeVariant> = {
    PENDING: 'warning',
    SUCCESS: 'success',
    FAILED: 'error',
    // Payment-service status map (GET /admin/bookings/{id}/status)
    PROCESSED: 'success',
};

export const paymentStatusVariant = (status?: string | null): BadgeVariant =>
    PAYMENT_VARIANTS[String(status || '').toUpperCase()] ?? 'neutral';

export const formatAmount = (amount: number | null | undefined, currency?: string | null) => {
    const value = Number(amount || 0).toLocaleString();
    const code = (currency || 'INR').toUpperCase();
    return code === 'INR' ? `₹${value}` : `${value} ${code}`;
};
