import { useCallback, useMemo } from 'react';
import { CalendarCheck, CheckCircle2, Hourglass, IndianRupee, ListOrdered, XCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { CrudSplitViewLayout } from '@/components/common/CrudSplitViewLayout';
import { StatsRow } from '@/components/common/StatsRow';
import { dateInputToIso } from '@/utils/serviceApi';
import { BookingPaymentsSection } from '@/features/payments/components/BookingPaymentsSection';
import { BOOKING_STATUSES, type Booking, type BookingFilters, type BookingStatus } from '../../../store/api';
import { DEFAULT_BOOKING_FILTERS } from '../../../store/reducer';
import { formatDateTime, formatDay, formatMoney, isCancellable, slotLabel } from '../../../utils';
import { BookingStatusBadge } from '../../../components/BookingStatusBadge';
import {
    EmptyResultsNotice,
    Pager,
    ResetButton,
    StatusChips,
    ToolbarField,
    ToolbarInput,
    ToolbarRow,
    ToolbarSelect,
} from '../../../components/ListToolbar';
import { BookingDetailsTab, BookingTimelineTab } from './BookingDetailTabs';

const TAB_DETAILS = 'details';
const TAB_TIMELINE = 'timeline';
const TAB_PAYMENTS = 'payments';
const DETAIL_TABS = [
    { id: TAB_DETAILS, label: 'Details' },
    { id: TAB_TIMELINE, label: 'Timeline' },
    { id: TAB_PAYMENTS, label: 'Payments' },
];

const STATUS_OPTIONS = BOOKING_STATUSES.map(s => ({ value: s, label: s.charAt(0) + s.slice(1).toLowerCase() }));

const SORT_OPTIONS = [
    { value: 'createdAt,desc', label: 'Newest first' },
    { value: 'createdAt,asc', label: 'Oldest first' },
    { value: 'grandTotal,desc', label: 'Grand total: high to low' },
    { value: 'grandTotal,asc', label: 'Grand total: low to high' },
    { value: 'bookingDate,asc', label: 'Booking date: soonest' },
    { value: 'bookingDate,desc', label: 'Booking date: latest' },
];

/** Short display form of a booking id (full id stays in the title attribute). */
const shortId = (id: string) => (id.length > 10 ? `…${id.slice(-8)}` : id);

/** `yyyy-MM-ddTHH:mm:ss` filter value back to the date input's `yyyy-MM-dd`. */
const dateInputValue = (iso?: string) => (iso ? iso.slice(0, 10) : '');

const hasActiveFilters = (f: BookingFilters) => !!(f.status?.length || f.from || f.to);

interface BookingsSplitViewProps {
    bookings: Booking[];
    loading: boolean;
    error: string | null;
    page: number;
    totalPages: number;
    totalElements: number;
    filters: BookingFilters;
    onFiltersChange: (filters: BookingFilters) => void;
    onRetry: () => void;
    selectedBooking: Booking | null;
    onSelectBooking: (booking: Booking | null) => void;
    detail: Booking | null;
    detailLoading: boolean;
    detailError: string | null;
    onReloadDetail: () => void;
    refreshKey: number;
    onCancel: (booking: Booking) => void;
}

export const BookingsSplitView = ({
    bookings,
    loading,
    error,
    page,
    totalPages,
    totalElements,
    filters,
    onFiltersChange,
    onRetry,
    selectedBooking,
    onSelectBooking,
    detail,
    detailLoading,
    detailError,
    onReloadDetail,
    refreshKey,
    onCancel,
}: BookingsSplitViewProps) => {

    const columns = [
        {
            header: 'Booking',
            accessorKey: 'bookingId',
            className: 'w-[32%] min-w-[240px] px-3 text-left font-semibold text-slate-900 dark:text-white',
            render: (booking: Booking) => (
                <div className="flex items-center gap-3 min-w-0">
                    <div
                        title={booking.bookingId}
                        className={cn(
                            "h-7 px-2 min-w-[32px] w-auto rounded-[6px] flex items-center gap-1.5 font-bold text-[11px] shrink-0 font-mono",
                            "bg-slate-100 text-slate-500 border border-slate-200/60 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400"
                        )}
                    >
                        <span className="text-[12px] leading-none font-sans">📅</span>
                        {shortId(booking.bookingId)}
                    </div>
                    <div className="min-w-0">
                        <div className="font-semibold text-[13.5px] text-slate-800 dark:text-slate-100 leading-tight truncate max-w-[320px]">
                            {booking.experienceName || 'Untitled experience'}
                        </div>
                        <div className="text-[11.5px] text-slate-400 dark:text-slate-500 mt-0.5 truncate max-w-[320px]">
                            {booking.userFullName || booking.userEmail || '-'}
                            {booking.userFullName && booking.userEmail && <span> · {booking.userEmail}</span>}
                        </div>
                    </div>
                </div>
            )
        },
        {
            header: 'Date & Slot',
            accessorKey: 'bookingDate',
            className: 'w-[20%] min-w-[150px] px-3 text-left',
            render: (booking: Booking) => (
                <div>
                    <div className="text-[13px] text-slate-600 dark:text-slate-300">{formatDay(booking.bookingDate)}</div>
                    {slotLabel(booking) && <div className="text-[11.5px] text-slate-400 dark:text-slate-500">{slotLabel(booking)}</div>}
                </div>
            )
        },
        {
            header: 'Guests',
            accessorKey: 'guestCount',
            className: 'w-[8%] min-w-[70px] px-3 text-center text-[13px] text-slate-600 dark:text-slate-300',
            render: (booking: Booking) => booking.guestCount,
        },
        {
            header: 'Amount',
            accessorKey: 'grandTotal',
            className: 'w-[12%] min-w-[100px] px-3 text-right',
            render: (booking: Booking) => (
                <span className="font-semibold text-[14px] text-slate-800 dark:text-slate-100">{formatMoney(booking.grandTotal)}</span>
            )
        },
        {
            header: 'Status',
            accessorKey: 'status',
            className: 'w-[12%] min-w-[110px] px-3 text-center',
            render: (booking: Booking) => <BookingStatusBadge status={booking.status} />
        },
        {
            header: 'Created',
            accessorKey: 'createdAt',
            className: 'w-[16%] min-w-[150px] px-3 text-left text-[12.5px] text-slate-500 dark:text-slate-400',
            render: (booking: Booking) => formatDateTime(booking.createdAt)
        },
    ];

    const renderListItem = useCallback((booking: Booking, isSelected: boolean) => (
        <div
            className={cn(
                "flex items-center gap-3 p-3 mb-1 cursor-pointer transition-all duration-200 rounded-lg group relative",
                isSelected
                    ? "bg-[var(--accent-light)]"
                    : "hover:bg-slate-50 dark:hover:bg-gray-800/50 transparent"
            )}
        >
            <div className={cn(
                "absolute left-2 w-1 h-8 rounded-r-md transition-all duration-300",
                isSelected ? "bg-[var(--accent)] opacity-100" : "opacity-0"
            )} />
            <div className="flex-1 min-w-0 ml-1">
                <div className={cn(
                    "font-semibold text-[13.5px] truncate mb-0.5 transition-colors leading-tight",
                    isSelected ? "text-[var(--accent)]" : "text-slate-800 dark:text-slate-100 group-hover:text-[var(--accent)]"
                )}>{booking.experienceName || 'Untitled experience'}</div>
                <div className="text-xs text-slate-400 dark:text-slate-500 font-medium truncate">
                    {booking.userFullName || booking.userEmail || '-'} • {formatDay(booking.bookingDate)}
                </div>
                <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono truncate" title={booking.bookingId}>
                    {shortId(booking.bookingId)} · {formatMoney(booking.grandTotal)}
                </div>
            </div>
            <BookingStatusBadge status={booking.status} className="scale-75 origin-right" />
        </div>
    ), []);

    const renderDetailsHeader = useCallback((item: Booking) => {
        const booking = detail && detail.bookingId === item.bookingId ? detail : item;
        return (
            <div className="px-3 md:px-4 pt-3 pr-12 flex flex-wrap items-start justify-between gap-3">
                <div className="flex gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-lg bg-[var(--accent-light)] flex items-center justify-center text-[var(--accent)] shrink-0">
                        <CalendarCheck size={22} />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight mb-1 break-words">
                            {booking.experienceName || (detailLoading ? 'Loading booking…' : 'Booking')}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold font-mono text-slate-400 bg-slate-100 dark:bg-gray-800 px-2 py-0.5 rounded-md break-all">
                                {booking.bookingId}
                            </span>
                            {booking.status && <BookingStatusBadge status={booking.status} />}
                            {booking.grandTotal > 0 && (
                                <span className="text-[12.5px] font-semibold text-slate-600 dark:text-slate-300">{formatMoney(booking.grandTotal)}</span>
                            )}
                        </div>
                    </div>
                </div>
                {detail && detail.bookingId === item.bookingId && isCancellable(detail.status) && (
                    <button
                        type="button"
                        onClick={() => onCancel(detail)}
                        className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-[12.5px] font-semibold hover:bg-rose-100 transition-colors dark:border-rose-900/40 dark:bg-rose-900/20 dark:text-rose-300"
                    >
                        <XCircle size={14} />
                        Cancel booking
                    </button>
                )}
            </div>
        );
    }, [detail, detailLoading, onCancel]);

    const renderDetailsPanel = useCallback((item: Booking, activeTab: string) => {
        if (activeTab === TAB_TIMELINE) {
            return <BookingTimelineTab key={item.bookingId} bookingId={item.bookingId} refreshKey={refreshKey} />;
        }
        if (activeTab === TAB_PAYMENTS) {
            return (
                <div className="pb-20 pt-1">
                    <BookingPaymentsSection key={item.bookingId} bookingId={item.bookingId} refreshKey={refreshKey} />
                </div>
            );
        }
        const fresh = detail && detail.bookingId === item.bookingId ? detail : null;
        return <BookingDetailsTab booking={fresh} loading={detailLoading} error={detailError} onRetry={onReloadDetail} />;
    }, [detail, detailLoading, detailError, onReloadDetail, refreshKey]);

    const setFilter = useCallback((patch: Partial<BookingFilters>) => {
        onFiltersChange({ ...filters, ...patch, page: 0 });
    }, [filters, onFiltersChange]);

    const renderStatsRow = useMemo(() => () => {
        const confirmed = bookings.filter(b => b.status === 'CONFIRMED');
        const pending = bookings.filter(b => b.status === 'PENDING').length;
        const confirmedValue = confirmed.reduce((sum, b) => sum + (Number(b.grandTotal) || 0), 0);

        return (
            <div className="flex flex-col gap-2">
                <StatsRow stats={[
                    {
                        icon: <ListOrdered size={18} style={{ color: 'var(--accent)' }} />,
                        iconBg: 'var(--accent-light)',
                        value: totalElements.toLocaleString(),
                        label: hasActiveFilters(filters) ? 'Matching bookings' : 'Total bookings',
                    },
                    {
                        icon: <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400" />,
                        iconBg: 'rgba(16, 185, 129, 0.12)',
                        value: confirmed.length,
                        label: 'Confirmed (this page)',
                    },
                    {
                        icon: <Hourglass size={18} className="text-orange-600 dark:text-orange-400" />,
                        iconBg: 'rgba(249, 115, 22, 0.12)',
                        value: pending,
                        label: 'Pending (this page)',
                    },
                    {
                        icon: <IndianRupee size={18} className="text-indigo-600 dark:text-indigo-400" />,
                        iconBg: 'rgba(99, 102, 241, 0.12)',
                        value: formatMoney(confirmedValue),
                        label: 'Confirmed value (this page)',
                    },
                ]} />

                <ToolbarRow>
                    <ToolbarField label="Status">
                        <StatusChips<BookingStatus>
                            options={STATUS_OPTIONS}
                            selected={(filters.status || []) as BookingStatus[]}
                            onChange={(status) => setFilter({ status })}
                        />
                    </ToolbarField>
                    <ToolbarField label="Created from" className="w-[150px]">
                        <ToolbarInput
                            type="date"
                            value={dateInputValue(filters.from)}
                            max={dateInputValue(filters.to) || undefined}
                            onChange={(e) => setFilter({ from: dateInputToIso(e.target.value) })}
                        />
                    </ToolbarField>
                    <ToolbarField label="Created to" className="w-[150px]">
                        <ToolbarInput
                            type="date"
                            value={dateInputValue(filters.to)}
                            min={dateInputValue(filters.from) || undefined}
                            onChange={(e) => setFilter({ to: dateInputToIso(e.target.value, true) })}
                        />
                    </ToolbarField>
                    <ToolbarField label="Sort" className="w-[210px]">
                        <ToolbarSelect
                            ariaLabel="Sort bookings"
                            value={filters.sort || 'createdAt,desc'}
                            onChange={(sort) => setFilter({ sort })}
                            options={SORT_OPTIONS}
                        />
                    </ToolbarField>
                    <div className="ml-auto">
                        <ResetButton
                            disabled={!hasActiveFilters(filters) && (filters.sort || 'createdAt,desc') === 'createdAt,desc'}
                            onClick={() => onFiltersChange(DEFAULT_BOOKING_FILTERS)}
                        />
                    </div>
                </ToolbarRow>

                {!loading && bookings.length === 0 && (
                    <EmptyResultsNotice
                        error={error}
                        onRetry={onRetry}
                        message={hasActiveFilters(filters) ? 'No bookings match these filters.' : 'No bookings yet.'}
                        hint={hasActiveFilters(filters) ? 'Try widening the date range or status.' : 'New bookings will appear here.'}
                        onReset={hasActiveFilters(filters) ? () => onFiltersChange(DEFAULT_BOOKING_FILTERS) : undefined}
                    />
                )}
            </div>
        );
    }, [bookings, error, filters, loading, onFiltersChange, onRetry, setFilter, totalElements]);

    // Shown at the end of the list (table footer / under the split-view list).
    const renderPagination = useCallback(() => (
        <Pager
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            label={totalElements === 1 ? 'booking' : 'bookings'}
            loading={loading}
            onPageChange={(next) => onFiltersChange({ ...filters, page: next })}
        />
    ), [page, totalPages, totalElements, loading, filters, onFiltersChange]);

    const customSearch = useCallback((booking: Booking, search: string) => {
        const s = search.toLowerCase();
        return [booking.bookingId, booking.experienceName, booking.userFullName, booking.userEmail, booking.locationName]
            .some(v => v?.toLowerCase().includes(s));
    }, []);

    return (
        <CrudSplitViewLayout
            data={bookings}
            loading={loading}
            resourceName="Booking"
            resourceNamePlural="Bookings"
            selectedItem={selectedBooking}
            onSelectItem={onSelectBooking}
            columns={columns}
            keyExtractor={(item: Booking) => item.bookingId}
            renderListItem={renderListItem}
            tabs={DETAIL_TABS}
            renderDetailsPanel={renderDetailsPanel}
            renderCustomDetailsHeader={renderDetailsHeader}
            customSearch={customSearch}
            renderStatsRow={renderStatsRow}
            renderPagination={renderPagination}
            emptyStateIcon="📅"
        />
    );
};
