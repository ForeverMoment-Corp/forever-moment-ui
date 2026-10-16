import { useCallback, useMemo, type ReactNode } from 'react';
import { CheckCircle2, CreditCard, ExternalLink, Hourglass, ListOrdered, XCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { CrudSplitViewLayout } from '@/components/common/CrudSplitViewLayout';
import { StatsRow } from '@/components/common/StatsRow';
import { Cell, FieldGrid, FieldLabel, SectionLabel } from '@/components/common/DetailsLayout';
import { dateFormatTo } from '@/utils/date';
import { EmptyResultsNotice, Pager } from '@/features/bookings/components/ListToolbar';
import { DetailsSkeleton, ErrorState } from '@/features/bookings/pages/Bookings/components/BookingDetailTabs';
import { BookingPaymentsSection } from '../../../components/BookingPaymentsSection';
import { PaymentStatusBadge } from '../../../components/PaymentStatusBadge';
import { formatAmount } from '../../../utils';
import { hasPaymentFilters, type Payment, type PaymentFilters } from '../../../store/api';
import { DEFAULT_PAYMENT_FILTERS } from '../../../store/reducer';
import { PaymentsToolbar } from './PaymentsToolbar';

const formatDateTime = (date?: string | null) => (date ? dateFormatTo(date, 'dd MMM yyyy, hh:mm a') : '-');
const shortId = (id: string) => (id.length > 12 ? `…${id.slice(-10)}` : id);

const Field = ({ label, children, full, mono }: { label: string; children: ReactNode; full?: boolean; mono?: boolean }) => (
    <Cell full={full}>
        <FieldLabel>{label}</FieldLabel>
        <div className={cn('text-[13px] font-semibold text-gray-900 dark:text-gray-100 break-all', mono && 'font-mono text-[12px] font-medium')}>
            {children === null || children === undefined || children === '' ? '-' : children}
        </div>
    </Cell>
);

interface PaymentsSplitViewProps {
    payments: Payment[];
    loading: boolean;
    error: string | null;
    page: number;
    totalPages: number;
    totalElements: number;
    filters: PaymentFilters;
    onFiltersChange: (filters: PaymentFilters) => void;
    onRetry: () => void;
    selectedPayment: Payment | null;
    onSelectPayment: (payment: Payment | null) => void;
    detail: Payment | null;
    detailLoading: boolean;
    detailError: string | null;
    onReloadDetail: () => void;
    onOpenBooking: (bookingId: string) => void;
}

export const PaymentsSplitView = ({
    payments,
    loading,
    error,
    page,
    totalPages,
    totalElements,
    filters,
    onFiltersChange,
    onRetry,
    selectedPayment,
    onSelectPayment,
    detail,
    detailLoading,
    detailError,
    onReloadDetail,
    onOpenBooking,
}: PaymentsSplitViewProps) => {

    const columns = [
        {
            header: 'ID',
            accessorKey: 'id',
            className: 'w-[8%] min-w-[70px] px-3 text-left',
            render: (pay: Payment) => (
                <span className="bg-slate-100 dark:bg-gray-800 px-2 py-0.5 rounded font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200">#{pay.id}</span>
            )
        },
        {
            header: 'Booking',
            accessorKey: 'bookingId',
            className: 'w-[20%] min-w-[150px] px-3 text-left',
            render: (pay: Payment) => (
                <span className="font-mono text-[12px] text-slate-600 dark:text-slate-300" title={pay.bookingId}>{shortId(pay.bookingId) || '-'}</span>
            )
        },
        {
            header: 'Provider',
            accessorKey: 'provider',
            className: 'w-[12%] min-w-[100px] px-3 text-left text-[13px] text-slate-500 dark:text-slate-400',
            render: (pay: Payment) => pay.provider || '-',
        },
        {
            header: 'Amount',
            accessorKey: 'amount',
            className: 'w-[12%] min-w-[100px] px-3 text-right font-bold text-slate-900 dark:text-white',
            render: (pay: Payment) => formatAmount(pay.amount, pay.currency),
        },
        {
            header: 'Status',
            accessorKey: 'status',
            className: 'w-[12%] min-w-[100px] px-3 text-left',
            render: (pay: Payment) => <PaymentStatusBadge status={pay.status} />
        },
        {
            header: 'Transaction',
            accessorKey: 'transactionId',
            className: 'w-[18%] min-w-[140px] px-3 text-left',
            render: (pay: Payment) => (
                <span className="font-mono text-[11.5px] text-slate-500 dark:text-slate-400 block truncate max-w-[200px]" title={pay.transactionId || ''}>
                    {pay.transactionId || '-'}
                </span>
            )
        },
        {
            header: 'Created',
            accessorKey: 'createdAt',
            className: 'w-[18%] min-w-[150px] px-3 text-left text-[12.5px] text-slate-500 dark:text-slate-400',
            render: (pay: Payment) => formatDateTime(pay.createdAt),
        },
    ];

    const renderListItem = useCallback((pay: Payment, isSelected: boolean) => (
        <div
            className={cn(
                "flex flex-col p-3 mb-1 cursor-pointer transition-all duration-200 rounded-lg group relative border-l-4",
                isSelected
                    ? "bg-[var(--accent-light)] border-[var(--accent)]"
                    : "hover:bg-slate-50 dark:hover:bg-gray-800/50 border-transparent"
            )}
        >
            <div className="flex justify-between items-start mb-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">#{pay.id}</span>
                <span className="text-[13px] font-bold text-slate-900 dark:text-white">{formatAmount(pay.amount, pay.currency)}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
                <div className="flex flex-col min-w-0">
                    <span className={cn(
                        "font-semibold text-[13px] truncate font-mono",
                        isSelected ? "text-[var(--accent)]" : "text-slate-700 dark:text-slate-200"
                    )} title={pay.bookingId}>{shortId(pay.bookingId)}</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">{formatDateTime(pay.createdAt)} • {pay.provider || '-'}</span>
                </div>
                <PaymentStatusBadge status={pay.status} className="scale-75 origin-right shrink-0" />
            </div>
        </div>
    ), []);

    // Same header as the other detail pages: icon, title, id chip, status and the main action on the right.
    const renderDetailsHeader = useCallback((item: Payment) => {
        const p = detail && detail.id === item.id ? detail : item;
        return (
            <div className="px-3 md:px-4 pt-3 pr-12 flex flex-wrap items-start justify-between gap-3">
                <div className="flex gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-lg bg-[var(--accent-light)] flex items-center justify-center text-[var(--accent)] shrink-0">
                        <CreditCard size={22} />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight mb-1 break-words">
                            {formatAmount(p.amount, p.currency)}
                            {p.provider && <span className="ml-2 text-[13px] font-semibold text-slate-500 dark:text-slate-400">via {p.provider}</span>}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold font-mono text-slate-400 bg-slate-100 dark:bg-gray-800 px-2 py-0.5 rounded-md">
                                #{p.id}
                            </span>
                            {p.status && <PaymentStatusBadge status={p.status} />}
                            {p.createdAt && <span className="text-[12.5px] text-slate-500 dark:text-slate-400">{formatDateTime(p.createdAt)}</span>}
                        </div>
                    </div>
                </div>
                {p.bookingId && (
                    <button
                        type="button"
                        onClick={() => onOpenBooking(p.bookingId)}
                        className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-[12.5px] font-semibold text-slate-700 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-light)] dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300"
                    >
                        <ExternalLink size={14} />
                        Open booking
                    </button>
                )}
            </div>
        );
    }, [detail, onOpenBooking]);

    const renderDetailsPanel = useCallback((item: Payment, activeTab: string) => {
        // "Booking" tab: every payment attempt for this booking, plus the payment service's status.
        if (activeTab === TAB_BOOKING) {
            if (!item.bookingId) return <p className="pt-2 text-[13px] text-slate-500">This payment is not linked to a booking.</p>;
            return (
                <div className="pb-20 pt-1">
                    <BookingPaymentsSection
                        key={item.bookingId}
                        bookingId={item.bookingId}
                        currentPaymentId={item.id}
                        onSelectPayment={onSelectPayment}
                    />
                </div>
            );
        }

        const pay = detail && detail.id === item.id ? detail : null;
        if (!pay && detailLoading) return <DetailsSkeleton />;
        if (!pay && detailError) return <ErrorState message={detailError} onRetry={onReloadDetail} />;
        const p = pay ?? item;
        return (
            <div className="pb-20 pt-1">
                <SectionLabel>Payment</SectionLabel>
                <FieldGrid>
                    <Field label="Amount">{formatAmount(p.amount, p.currency)}</Field>
                    <Field label="Status"><PaymentStatusBadge status={p.status} /></Field>
                    <Field label="Provider">{p.provider}</Field>
                    <Field label="Currency">{p.currency}</Field>
                    <Field label="Booking" full mono>{p.bookingId}</Field>
                </FieldGrid>

                <SectionLabel>References</SectionLabel>
                <FieldGrid>
                    <Field label="Transaction ID" full mono>{p.transactionId}</Field>
                    <Field label="Provider session ID" full mono>{p.providerSessionId}</Field>
                    <Field label="Correlation ID" full mono>{p.correlationId}</Field>
                    <Field label="Payment link" full>
                        {p.paymentUrl ? (
                            <a
                                href={p.paymentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-[var(--accent)] hover:underline font-medium"
                            >
                                <ExternalLink size={13} className="shrink-0" />
                                Open payment page
                            </a>
                        ) : null}
                    </Field>
                </FieldGrid>

                <SectionLabel>Timestamps</SectionLabel>
                <FieldGrid>
                    <Field label="Created">{formatDateTime(p.createdAt)}</Field>
                    <Field label="Updated">{formatDateTime(p.updatedAt)}</Field>
                </FieldGrid>
            </div>
        );
    }, [detail, detailLoading, detailError, onReloadDetail, onSelectPayment]);

    const renderStatsRow = useMemo(() => () => {
        const success = payments.filter(p => p.status === 'SUCCESS').length;
        const pending = payments.filter(p => p.status === 'PENDING').length;
        const failed = payments.filter(p => p.status === 'FAILED').length;
        const active = hasPaymentFilters(filters);
        return (
            <div className="flex flex-col gap-2">
                <StatsRow stats={[
                    {
                        icon: <ListOrdered size={18} style={{ color: 'var(--accent)' }} />,
                        iconBg: 'var(--accent-light)',
                        value: totalElements.toLocaleString(),
                        label: active ? 'Matching payments' : 'Total payments',
                    },
                    {
                        icon: <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400" />,
                        iconBg: 'rgba(16, 185, 129, 0.12)',
                        value: success,
                        label: 'Successful (this page)',
                    },
                    {
                        icon: <Hourglass size={18} className="text-orange-600 dark:text-orange-400" />,
                        iconBg: 'rgba(249, 115, 22, 0.12)',
                        value: pending,
                        label: 'Pending (this page)',
                    },
                    {
                        icon: <XCircle size={18} className="text-rose-600 dark:text-rose-400" />,
                        iconBg: 'rgba(244, 63, 94, 0.12)',
                        value: failed,
                        label: 'Failed (this page)',
                    },
                ]} />

                <PaymentsToolbar filters={filters} onChange={onFiltersChange} />

                {!loading && payments.length === 0 && (
                    <EmptyResultsNotice
                        error={error}
                        onRetry={onRetry}
                        message={active ? 'No payments match these filters.' : 'No payments yet.'}
                        hint={active ? 'Try widening the date or amount range.' : 'Payment attempts will appear here.'}
                        onReset={active ? () => onFiltersChange(DEFAULT_PAYMENT_FILTERS) : undefined}
                    />
                )}
            </div>
        );
    }, [payments, filters, onFiltersChange, totalElements, loading, error, onRetry]);

    // Shown at the end of the list (table footer / under the split-view list), with the page-load spinner.
    const renderPagination = useCallback(() => (
        <Pager
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            label={totalElements === 1 ? 'payment' : 'payments'}
            loading={loading}
            onPageChange={(next) => onFiltersChange({ ...filters, page: next })}
        />
    ), [page, totalPages, totalElements, loading, filters, onFiltersChange]);

    const customSearch = useCallback((pay: Payment, search: string) => {
        const s = search.toLowerCase();
        return [String(pay.id), pay.bookingId, pay.provider, pay.transactionId, pay.providerSessionId, pay.correlationId]
            .some(v => v?.toLowerCase().includes(s));
    }, []);

    return (
        <CrudSplitViewLayout
            data={payments}
            loading={loading}
            resourceName="Payment"
            resourceNamePlural="Payments"
            selectedItem={selectedPayment}
            onSelectItem={onSelectPayment}
            columns={columns}
            keyExtractor={(pay: Payment) => pay.id}
            renderListItem={renderListItem}
            tabs={DETAIL_TABS}
            renderDetailsPanel={renderDetailsPanel}
            renderCustomDetailsHeader={renderDetailsHeader}
            customSearch={customSearch}
            renderStatsRow={renderStatsRow}
            renderPagination={renderPagination}
            emptyStateIcon={<CreditCard size={28} className="mx-auto" />}
        />
    );
};

const TAB_DETAILS = 'details';
const TAB_BOOKING = 'booking';
const DETAIL_TABS = [
    { id: TAB_DETAILS, label: 'Details' },
    { id: TAB_BOOKING, label: 'Booking' },
];
