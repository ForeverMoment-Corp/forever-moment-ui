import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AlertTriangle, CalendarClock, RefreshCw } from 'lucide-react';
import { Cell, FieldGrid, FieldLabel, SectionLabel } from '@/components/common/DetailsLayout';
import { Skeleton } from '@/components/common/Skeleton';
import { apiErrorMessage } from '@/utils/serviceApi';
import { cn } from '@/utils/cn';
import { fetchBookingEventsApi, type Booking, type BookingTimelineEntry } from '../../../store/api';
import { bookingStatusVariant, formatDateTime, formatDay, formatMoney, slotLabel } from '../../../utils';
import { BookingStatusBadge } from '../../../components/BookingStatusBadge';

const Value = ({ children, mono }: { children: ReactNode; mono?: boolean }) => (
    <p className={cn('text-[13px] font-semibold text-gray-900 dark:text-gray-100 break-words', mono && 'font-mono text-[12px]')}>
        {children === null || children === undefined || children === '' ? '-' : children}
    </p>
);

const Field = ({ label, children, full, mono }: { label: string; children: ReactNode; full?: boolean; mono?: boolean }) => (
    <Cell full={full}>
        <FieldLabel>{label}</FieldLabel>
        <Value mono={mono}>{children}</Value>
    </Cell>
);

export const DetailsSkeleton = () => (
    <div className="space-y-3 pt-1">
        {[0, 1, 2].map(i => (
            <div key={i} className="space-y-1.5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-24 w-full" />
            </div>
        ))}
    </div>
);

export const ErrorState = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
    <div className="flex flex-col items-center rounded-lg border border-rose-200 bg-rose-50 px-4 py-6 text-center dark:border-rose-900/40 dark:bg-rose-900/20">
        <AlertTriangle size={20} className="text-rose-500 mb-1.5" />
        <p className="text-[13px] font-medium text-rose-700 dark:text-rose-300">{message}</p>
        {onRetry && (
            <button
                type="button"
                onClick={onRetry}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[12px] font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/40 dark:bg-gray-900 dark:text-rose-300"
            >
                <RefreshCw size={12} />
                Retry
            </button>
        )}
    </div>
);

/** "Details" tab: the fresh GET /admin/bookings/{id} payload. */
export const BookingDetailsTab = ({
    booking,
    loading,
    error,
    onRetry,
}: {
    booking: Booking | null;
    loading: boolean;
    error: string | null;
    onRetry: () => void;
}) => {
    if (loading && !booking) return <DetailsSkeleton />;
    if (error && !booking) return <ErrorState message={error} onRetry={onRetry} />;
    if (!booking) return null;

    const slot = slotLabel(booking);
    return (
        <div className="pb-20 pt-1">
            {(booking.failureReason || booking.cancelReason) && (
                <div className={cn(
                    'mb-3 rounded-lg border px-3 py-2 text-[13px]',
                    booking.status === 'FAILED'
                        ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/40 dark:bg-rose-900/20 dark:text-rose-300'
                        : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-gray-700 dark:bg-gray-800/60 dark:text-slate-300'
                )}>
                    {booking.failureReason && <p><span className="font-semibold">Failure reason:</span> {booking.failureReason}</p>}
                    {booking.cancelReason && <p><span className="font-semibold">Cancel reason:</span> {booking.cancelReason}</p>}
                </div>
            )}

            <SectionLabel>Customer</SectionLabel>
            <FieldGrid>
                <Field label="Name">{booking.userFullName}</Field>
                <Field label="Email">
                    {booking.userEmail ? (
                        <a href={`mailto:${booking.userEmail}`} className="text-[var(--accent)] hover:underline break-all">{booking.userEmail}</a>
                    ) : null}
                </Field>
                <Field label="Username">{booking.username}</Field>
                <Field label="User ID">{booking.userId}</Field>
            </FieldGrid>

            <SectionLabel>Experience</SectionLabel>
            <FieldGrid>
                <Field label="Experience" full>
                    {booking.experienceName}
                    {booking.experienceId != null && <span className="ml-1.5 text-[11px] font-medium text-slate-400">#{booking.experienceId}</span>}
                </Field>
                <Field label="Location">
                    {booking.locationName}
                    {booking.locationId != null && <span className="ml-1.5 text-[11px] font-medium text-slate-400">#{booking.locationId}</span>}
                </Field>
                <Field label="Pincode">{booking.pincode}</Field>
                <Field label="Booking date">{formatDay(booking.bookingDate)}</Field>
                <Field label="Time slot">{slot}</Field>
                <Field label="Guests">{booking.guestCount}</Field>
                <Field label="Pricing level">{booking.pricingLevel}</Field>
            </FieldGrid>

            <SectionLabel>Price breakdown</SectionLabel>
            <div className="rounded-lg border border-slate-200 dark:border-gray-700 overflow-hidden mb-1 text-[13px]">
                <PriceRow
                    label={`Price per person${booking.guestCount ? ` × ${booking.guestCount}` : ''}`}
                    value={formatMoney(booking.resolvedPricePerPerson)}
                />
                <PriceRow label="Experience total" value={formatMoney(booking.totalAmount)} />
                {booking.addons.map((a, i) => (
                    <PriceRow
                        key={a.id ?? a.addonMapperId ?? i}
                        label={<span className="pl-3 text-slate-500 dark:text-slate-400">+ {a.addonName}</span>}
                        value={a.free ? 'Free' : formatMoney(a.effectivePrice)}
                    />
                ))}
                <PriceRow label="Add-ons total" value={formatMoney(booking.addonsTotal)} />
                <PriceRow label="Grand total" value={formatMoney(booking.grandTotal)} strong />
            </div>

            <SectionLabel>Timestamps</SectionLabel>
            <FieldGrid>
                <Field label="Created">{formatDateTime(booking.createdAt)}</Field>
                <Field label="Requested">{formatDateTime(booking.requestedAt)}</Field>
                <Field label="Confirmed">{formatDateTime(booking.confirmedAt)}</Field>
                <Field label="Cancelled">{formatDateTime(booking.cancelledAt)}</Field>
                <Field label="Last updated" full>{formatDateTime(booking.updatedAt)}</Field>
            </FieldGrid>
        </div>
    );
};

const PriceRow = ({ label, value, strong }: { label: ReactNode; value: string; strong?: boolean }) => (
    <div className={cn(
        'flex items-center justify-between gap-3 px-3 py-1.5 border-b last:border-b-0 border-slate-100 dark:border-gray-800',
        strong ? 'bg-slate-50 dark:bg-gray-800/60 font-bold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'
    )}>
        <span>{label}</span>
        <span className={cn('tabular-nums', !strong && 'font-semibold text-slate-800 dark:text-slate-100')}>{value}</span>
    </div>
);

const DOT_CLASSES: Record<string, string> = {
    success: 'bg-emerald-500',
    warning: 'bg-orange-400',
    error: 'bg-rose-500',
    neutral: 'bg-slate-400',
    info: 'bg-indigo-500',
};

/** "Timeline" tab: GET /admin/bookings/{id}/events, oldest first. */
export const BookingTimelineTab = ({ bookingId, refreshKey }: { bookingId: string; refreshKey: number }) => {
    const [events, setEvents] = useState<BookingTimelineEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            setEvents(await fetchBookingEventsApi(bookingId));
        } catch (e) {
            setEvents([]);
            setError(apiErrorMessage(e, 'Failed to load the booking timeline'));
        } finally {
            setLoading(false);
        }
    }, [bookingId]);

    useEffect(() => {
        load();
    }, [load, refreshKey]);

    if (loading) {
        return (
            <div className="space-y-4 pt-2">
                {[0, 1, 2].map(i => (
                    <div key={i} className="flex gap-3">
                        <Skeleton className="h-3 w-3 rounded-full mt-1" />
                        <div className="flex-1 space-y-1.5">
                            <Skeleton className="h-3.5 w-40" />
                            <Skeleton className="h-3 w-28" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }
    if (error) return <ErrorState message={error} onRetry={load} />;
    if (events.length === 0) {
        return (
            <div className="flex flex-col items-center rounded-lg border border-dashed border-slate-300 py-8 text-center dark:border-gray-700">
                <CalendarClock size={20} className="text-slate-300 dark:text-slate-600 mb-1.5" />
                <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400">No events recorded for this booking</p>
            </div>
        );
    }

    return (
        <ol className="relative pt-1 pb-16">
            {events.map((e, i) => {
                const last = i === events.length - 1;
                return (
                    <li key={`${e.status}-${e.occurredAt}-${i}`} className="relative flex gap-3 pb-4 last:pb-0">
                        {!last && <span className="absolute left-[5px] top-4 bottom-0 w-px bg-slate-200 dark:bg-gray-700" aria-hidden />}
                        <span className={cn('relative mt-1 h-[11px] w-[11px] shrink-0 rounded-full ring-4 ring-white dark:ring-[#0f1117]', DOT_CLASSES[bookingStatusVariant(e.status)])} />
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[13.5px] font-semibold text-slate-800 dark:text-slate-100">{e.label || e.status}</span>
                                <BookingStatusBadge status={e.status} className="scale-90 origin-left" />
                            </div>
                            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">{formatDateTime(e.occurredAt)}</p>
                            {e.reason && (
                                <p className="mt-1 text-[12.5px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-gray-800/60 rounded-md px-2 py-1 break-words">
                                    {e.reason}
                                </p>
                            )}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
};
