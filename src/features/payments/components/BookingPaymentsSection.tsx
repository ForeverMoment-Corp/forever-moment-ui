import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CreditCard, RefreshCw } from 'lucide-react';
import { Cell, FieldGrid, FieldLabel, SectionLabel } from '@/components/common/DetailsLayout';
import { Skeleton } from '@/components/common/Skeleton';
import { apiErrorMessage, toIsoDate } from '@/utils/serviceApi';
import { dateFormatTo } from '@/utils/date';
import { cn } from '@/utils/cn';
import { fetchBookingPaymentStatusApi, fetchPaymentsByBookingApi, type OutboxEvent, type Payment } from '../store/api';
import { formatAmount } from '../utils';
import { PaymentStatusBadge } from './PaymentStatusBadge';

const formatDateTime = (date?: string | null) => (date ? dateFormatTo(date, 'dd MMM yyyy, hh:mm a') : '-');

interface BookingPaymentsSectionProps {
    bookingId: string;
    /** Marks this attempt in the list (payments page). */
    currentPaymentId?: number;
    /** Re-fetches when this changes (e.g. after a cancel). */
    refreshKey?: number;
    onSelectPayment?: (payment: Payment) => void;
}

/**
 * Every payment attempt for a booking (payment service: GET /admin/payments/booking/{id}) plus the
 * payment service's own view of the booking (GET /admin/bookings/{id}/status).
 */
export const BookingPaymentsSection = ({ bookingId, currentPaymentId, refreshKey, onSelectPayment }: BookingPaymentsSectionProps) => {
    const [attempts, setAttempts] = useState<Payment[]>([]);
    const [statusMap, setStatusMap] = useState<Record<string, unknown> | null>(null);
    const [loading, setLoading] = useState(true);
    const [attemptsError, setAttemptsError] = useState<string | null>(null);
    const [statusError, setStatusError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setAttemptsError(null);
        setStatusError(null);
        try {
            const [attemptsResult, statusResult] = await Promise.allSettled([
                fetchPaymentsByBookingApi(bookingId),
                fetchBookingPaymentStatusApi(bookingId),
            ]);
            if (attemptsResult.status === 'fulfilled') {
                setAttempts(attemptsResult.value);
            } else {
                setAttempts([]);
                setAttemptsError(apiErrorMessage(attemptsResult.reason, 'Failed to load payment attempts'));
            }
            if (statusResult.status === 'fulfilled') {
                setStatusMap(statusResult.value);
            } else {
                setStatusMap(null);
                setStatusError(apiErrorMessage(statusResult.reason, 'Failed to load payment-service status'));
            }
        } finally {
            setLoading(false);
        }
    }, [bookingId]);

    useEffect(() => {
        load();
    }, [load, refreshKey]);

    if (loading) {
        return (
            <div className="space-y-2 pt-1">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
            </div>
        );
    }

    const record = statusMap?.record && typeof statusMap.record === 'object' ? (statusMap.record as OutboxEvent) : null;
    const serviceStatus = typeof statusMap?.status === 'string' ? statusMap.status : null;

    return (
        <div className="space-y-1">
            <div className="flex items-center justify-between">
                <SectionLabel>Payment service status</SectionLabel>
                <button
                    type="button"
                    onClick={load}
                    className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-slate-400 hover:text-[var(--accent)]"
                >
                    <RefreshCw size={12} />
                    Refresh
                </button>
            </div>
            {statusError ? (
                <ErrorLine message={statusError} />
            ) : (
                <FieldGrid>
                    <Cell>
                        <FieldLabel>Status</FieldLabel>
                        <PaymentStatusBadge status={serviceStatus} />
                    </Cell>
                    <Cell>
                        <FieldLabel>Last event</FieldLabel>
                        <p className="text-[13px] font-semibold text-gray-900 dark:text-gray-100">{record?.eventType || '-'}</p>
                    </Cell>
                    {record && (
                        <>
                            <Cell>
                                <FieldLabel>Outbox status</FieldLabel>
                                <p className="text-[13px] font-semibold text-gray-900 dark:text-gray-100">{record.status || '-'}</p>
                            </Cell>
                            <Cell>
                                <FieldLabel>Recorded</FieldLabel>
                                <p className="text-[13px] font-semibold text-gray-900 dark:text-gray-100">{formatDateTime(toIsoDate(record.createdAt))}</p>
                            </Cell>
                            <Cell full>
                                <FieldLabel>Event ID</FieldLabel>
                                <p className="text-[12px] font-mono text-gray-700 dark:text-gray-300 break-all">{record.eventId || '-'}</p>
                            </Cell>
                            {record.payload && (
                                <Cell full>
                                    <FieldLabel>Payload</FieldLabel>
                                    <pre className="mt-1 max-h-48 overflow-auto rounded-md bg-slate-50 p-2 text-[11px] text-slate-600 dark:bg-gray-800 dark:text-slate-300 whitespace-pre-wrap break-all">
                                        {prettyJson(record.payload)}
                                    </pre>
                                </Cell>
                            )}
                        </>
                    )}
                </FieldGrid>
            )}

            <SectionLabel>Payment attempts ({attempts.length})</SectionLabel>
            {attemptsError ? (
                <ErrorLine message={attemptsError} />
            ) : attempts.length === 0 ? (
                <div className="flex flex-col items-center rounded-lg border border-dashed border-slate-300 py-6 text-center dark:border-gray-700">
                    <CreditCard size={20} className="text-slate-300 dark:text-slate-600 mb-1.5" />
                    <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400">No payment attempts for this booking yet</p>
                </div>
            ) : (
                <div className="space-y-1.5">
                    {attempts.map((p, i) => {
                        const isCurrent = p.id === currentPaymentId;
                        const clickable = !!onSelectPayment && !isCurrent;
                        return (
                            <div
                                key={p.id}
                                onClick={clickable ? () => onSelectPayment?.(p) : undefined}
                                className={cn(
                                    'rounded-lg border px-3 py-2 transition-colors',
                                    isCurrent
                                        ? 'border-[var(--accent)] bg-[var(--accent-light)]'
                                        : 'border-slate-200 bg-white dark:border-gray-800 dark:bg-gray-900',
                                    clickable && 'cursor-pointer hover:border-[var(--accent)]'
                                )}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">#{p.id}</span>
                                        <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100">{formatAmount(p.amount, p.currency)}</span>
                                        {i === 0 && <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Latest</span>}
                                        {isCurrent && <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">This payment</span>}
                                    </div>
                                    <PaymentStatusBadge status={p.status} />
                                </div>
                                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                                    <span>{p.provider || 'Unknown provider'}</span>
                                    <span>{formatDateTime(p.createdAt)}</span>
                                    {p.transactionId && <span className="font-mono break-all">Txn {p.transactionId}</span>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const ErrorLine = ({ message }: { message: string }) => (
    <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[12.5px] text-rose-700 dark:border-rose-900/40 dark:bg-rose-900/20 dark:text-rose-300">
        <AlertTriangle size={14} className="shrink-0" />
        {message}
    </div>
);

const prettyJson = (raw: unknown) => {
    if (typeof raw !== 'string') return JSON.stringify(raw, null, 2);
    try {
        return JSON.stringify(JSON.parse(raw), null, 2);
    } catch {
        return raw;
    }
};
