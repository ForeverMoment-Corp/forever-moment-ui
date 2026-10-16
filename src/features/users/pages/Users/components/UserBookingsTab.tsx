import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarX, ChevronLeft, ChevronRight, RefreshCw, Users as GuestsIcon } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SectionLabel } from '@/components/common/DetailsLayout';
import { Skeleton } from '@/components/common/Skeleton';
import { dateFormatTo } from '@/utils/date';
import { apiErrorMessage, type PageResult } from '@/utils/serviceApi';
import { fetchUserBookingsApi, type Booking } from '@/features/bookings/store/api';

const PAGE_SIZE = 10;

const STATUS_VARIANT: Record<string, 'warning' | 'success' | 'error' | 'neutral'> = {
    PENDING: 'warning',
    CONFIRMED: 'success',
    FAILED: 'error',
    CANCELLED: 'neutral',
};

const formatDate = (date?: string | null) => (date ? dateFormatTo(date, 'dd MMM yyyy, hh:mm a') : '-');

/** "Bookings" tab: GET /admin/bookings/user/{userId} (booking service), paged. */
export const UserBookingsTab = ({ userId }: { userId: number }) => {
    const [page, setPage] = useState(0);
    const [result, setResult] = useState<PageResult<Booking> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async (targetPage: number, isCancelled: () => boolean = () => false) => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchUserBookingsApi(userId, targetPage, PAGE_SIZE);
            if (!isCancelled()) setResult(data);
        } catch (e) {
            if (isCancelled()) return;
            const message = apiErrorMessage(e, 'Failed to load bookings');
            const status = (e as { response?: { status?: number } })?.response?.status ?? 0;
            // The interceptor already toasts 404/405/409/413/415/5xx
            if (![401, 403, 404, 405, 409, 412, 413, 415].includes(status) && !(status >= 500)) {
                toast.error(message);
            }
            setError(message);
            setResult(null);
        } finally {
            if (!isCancelled()) setLoading(false);
        }
    }, [userId]);

    // Rendered with key={userId}, so selecting another user remounts at page 0
    useEffect(() => {
        let cancelled = false;
        load(page, () => cancelled);
        return () => { cancelled = true; };
    }, [load, page]);

    const bookings = result?.content ?? [];
    const totalPages = result?.totalPages ?? 0;
    const totalElements = result?.totalElements ?? 0;

    return (
        <div className="pb-6">
            <div className="flex items-center justify-between">
                <SectionLabel>Bookings{result && !loading ? ` (${totalElements})` : ''}</SectionLabel>
                <button
                    onClick={() => load(page)}
                    disabled={loading}
                    title="Refresh"
                    className="w-7 h-7 rounded-lg flex items-center justify-center border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-500 hover:text-[var(--accent)] hover:border-[var(--accent)] transition-all disabled:opacity-50"
                >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                </button>
            </div>

            {loading ? (
                <div className="space-y-2">
                    {[0, 1, 2].map(i => <Skeleton key={i} className="h-[60px] w-full rounded-lg" />)}
                </div>
            ) : error ? (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-[13px] text-red-700 dark:border-red-900/40 dark:bg-red-900/10 dark:text-red-400">
                    {error}
                </div>
            ) : bookings.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400 dark:text-slate-500">
                    <CalendarX size={28} className="mb-2" />
                    <div className="text-[13px]">This user has no bookings yet.</div>
                </div>
            ) : (
                <div className="space-y-2">
                    {bookings.map(b => (
                        <Link
                            key={b.bookingId}
                            to={`/admin/bookings?bookingId=${encodeURIComponent(b.bookingId)}`}
                            className="block rounded-lg border border-slate-200 bg-white px-3 py-2.5 transition-all hover:border-[var(--accent)] hover:bg-[var(--accent-light)] dark:border-gray-700 dark:bg-gray-900"
                        >
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-[11.5px] font-semibold text-slate-500 dark:text-slate-400 truncate">{b.bookingId}</span>
                                <StatusBadge
                                    status={b.status}
                                    variant={STATUS_VARIANT[String(b.status).toUpperCase()] ?? 'neutral'}
                                    className="ml-auto shrink-0"
                                />
                            </div>
                            <div className="mt-0.5 font-semibold text-[13.5px] text-slate-900 dark:text-white truncate">
                                {b.experienceName || (b.experienceId != null ? `Experience #${b.experienceId}` : '-')}
                            </div>
                            <div className="mt-0.5 flex items-center gap-3 text-[12px] text-slate-500 dark:text-slate-400">
                                <span>{formatDate(b.bookingDate)}</span>
                                <span className="inline-flex items-center gap-1"><GuestsIcon size={12} />{b.guestCount ?? 0}</span>
                                <span className="ml-auto font-semibold text-slate-800 dark:text-slate-200">
                                    {`₹${Number(b.grandTotal ?? 0).toLocaleString()}`}
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {!loading && !error && totalPages > 1 && (
                <div className="mt-3 flex items-center justify-between text-[12.5px] text-slate-500 dark:text-slate-400">
                    <span>Page {page + 1} of {totalPages}</span>
                    <div className="flex gap-1.5">
                        <button
                            onClick={() => setPage(p => Math.max(0, p - 1))}
                            disabled={page === 0}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-[13px] dark:border-gray-700 dark:bg-gray-900 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all disabled:opacity-40 disabled:pointer-events-none"
                        >
                            <ChevronLeft size={14} /> Prev
                        </button>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                            disabled={page >= totalPages - 1}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-[13px] dark:border-gray-700 dark:bg-gray-900 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all disabled:opacity-40 disabled:pointer-events-none"
                        >
                            Next <ChevronRight size={14} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
