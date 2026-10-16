import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { Modal } from '@/components/common/Modal';
import { Textarea } from '@/components/common/Textarea';
import type { RootState } from '@/store/store';
import { useAppDispatch } from '@/store/hooks';
import { apiErrorMessage } from '@/utils/serviceApi';
import { cancelBooking, getBookings } from '../../../store/actions';
import { fetchBookingByIdApi, normalizeBooking, type Booking, type BookingFilters } from '../../../store/api';
import { notifyError } from '../../../utils';
import { BookingsSplitView } from './BookingsSplitView';
import '../../css/styles.scss';

const Bookings = () => {
    const dispatch = useAppDispatch();
    const { data: bookings, page, totalPages, totalElements, filters, loading, cancelling, error } =
        useSelector((state: RootState) => state.bookings);
    const [searchParams, setSearchParams] = useSearchParams();
    // The selected booking lives in the URL (?bookingId=) so payments and other pages can deep-link to it
    const selectedId = searchParams.get('bookingId');

    const [detail, setDetail] = useState<Booking | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailError, setDetailError] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
    const [cancelReason, setCancelReason] = useState('');

    const loadList = useCallback((next: BookingFilters, isBackground = false) => {
        dispatch(getBookings(next, isBackground));
    }, [dispatch]);

    // Initial load with whatever filters the store already holds (kept across navigation)
    const [initialFilters] = useState(filters);
    useEffect(() => {
        loadList(initialFilters);
    }, [loadList, initialFilters]);

    const loadDetail = useCallback(async (bookingId: string) => {
        setDetailLoading(true);
        setDetailError(null);
        try {
            const fresh = await fetchBookingByIdApi(bookingId);
            setDetail(fresh);
        } catch (e) {
            setDetailError(apiErrorMessage(e, 'Failed to load booking'));
        } finally {
            setDetailLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!selectedId) {
            setDetail(null);
            setDetailError(null);
            return;
        }
        loadDetail(selectedId);
    }, [selectedId, loadDetail, refreshKey]);

    // Fresh detail wins; fall back to the list row, then to a stub while a deep-linked booking loads
    const selectedBooking = useMemo<Booking | null>(() => {
        if (!selectedId) return null;
        if (detail?.bookingId === selectedId) return detail;
        return bookings.find(b => b.bookingId === selectedId) ?? { ...normalizeBooking({ bookingId: selectedId }), status: '' };
    }, [selectedId, detail, bookings]);

    const handleSelect = useCallback((booking: Booking | null) => {
        setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            if (booking) next.set('bookingId', booking.bookingId);
            else next.delete('bookingId');
            return next;
        }, { replace: true });
    }, [setSearchParams]);

    const handleReloadDetail = useCallback(() => {
        if (selectedId) loadDetail(selectedId);
    }, [selectedId, loadDetail]);

    const handleRetryList = useCallback(() => loadList(filters), [loadList, filters]);

    const openCancel = useCallback((booking: Booking) => {
        setCancelReason('');
        setCancelTarget(booking);
    }, []);

    const closeCancel = () => {
        if (!cancelling) setCancelTarget(null);
    };

    const handleConfirmCancel = async () => {
        if (!cancelTarget) return;
        try {
            await dispatch(cancelBooking(cancelTarget.bookingId, cancelReason.trim() || undefined));
            toast.success(`Booking ${cancelTarget.bookingId} cancelled`);
            setCancelTarget(null);
            setRefreshKey(k => k + 1);
            loadList(filters, true);
        } catch (e) {
            notifyError(e, 'Failed to cancel booking');
        }
    };

    const wasConfirmed = cancelTarget?.status === 'CONFIRMED';

    return (
        <div className="bookings-page-container w-full h-full flex flex-col">
            <BookingsSplitView
                bookings={bookings}
                loading={loading}
                error={error}
                page={page}
                totalPages={totalPages}
                totalElements={totalElements}
                filters={filters}
                onFiltersChange={loadList}
                onRetry={handleRetryList}
                selectedBooking={selectedBooking}
                onSelectBooking={handleSelect}
                detail={detail}
                detailLoading={detailLoading}
                detailError={detailError}
                onReloadDetail={handleReloadDetail}
                refreshKey={refreshKey}
                onCancel={openCancel}
            />

            <Modal
                isOpen={!!cancelTarget}
                onClose={closeCancel}
                title="Cancel booking"
                description={`Cancel booking ${cancelTarget?.bookingId ?? ''}${cancelTarget?.userFullName ? ` for ${cancelTarget.userFullName}` : ''}? This can't be undone.`}
                icon={XCircle}
                variant="danger"
                className="sm:max-w-lg"
                footer={
                    <>
                        <button
                            onClick={closeCancel}
                            disabled={cancelling}
                            className="flex-1 py-3 px-3 rounded-xl bg-slate-100 dark:bg-gray-800 text-[14px] font-bold text-slate-600 dark:text-slate-300 transition-all hover:bg-slate-200 dark:hover:bg-gray-700 active:scale-[0.98] disabled:opacity-60"
                        >
                            Keep booking
                        </button>
                        <button
                            onClick={handleConfirmCancel}
                            disabled={cancelling}
                            className="flex-1 py-3 px-3 rounded-xl bg-red-600 text-[14px] font-bold text-white shadow-sm transition-all hover:bg-red-700 hover:-translate-y-px hover:shadow-md active:translate-y-0 active:scale-[0.98] disabled:opacity-60"
                        >
                            {cancelling ? 'Cancelling...' : 'Cancel booking'}
                        </button>
                    </>
                }
            >
                <div className="space-y-3">
                    {wasConfirmed && (
                        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[12.5px] text-amber-800 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-300">
                            This booking is <strong>confirmed</strong> and has been paid. Cancelling does not refund the
                            customer automatically — issue the refund manually with the payment provider.
                        </p>
                    )}
                    <Textarea
                        id="cancel-booking-reason"
                        label="Reason (optional)"
                        placeholder="e.g. Customer requested cancellation by phone"
                        value={cancelReason}
                        maxLength={500}
                        onChange={(e) => setCancelReason(e.target.value)}
                        disabled={cancelling}
                    />
                </div>
            </Modal>
        </div>
    );
};

export default Bookings;
