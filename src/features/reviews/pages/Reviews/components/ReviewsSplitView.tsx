import { useCallback, useMemo } from 'react';
import { Check, Edit2, Loader2, MessageSquareText, RefreshCw, Star, ThumbsUp, Trash2, X, Clock } from 'lucide-react';
import { CrudSplitViewLayout } from '@/components/common/CrudSplitViewLayout';
import { RowActions } from '@/components/common/RowActions';
import { StatsRow } from '@/components/common/StatsRow';
import { Dropdown } from '@/components/common/Dropdown';
import { Cell, FieldGrid, FieldLabel, SectionLabel } from '@/components/common/DetailsLayout';
import { dateFormatTo } from '@/utils/date';
import { cn } from '@/utils/cn';
import type { Review, ReviewExperienceOption } from '../../../store/api';
import { ReviewStatusBadge, StarRating } from './ReviewStars';

export type ReviewStatusFilter = 'ALL' | 'PENDING' | 'APPROVED';

const STATUS_FILTERS: { value: ReviewStatusFilter; label: string }[] = [
    { value: 'ALL', label: 'All' },
    { value: 'PENDING', label: 'Pending' },
    { value: 'APPROVED', label: 'Approved' },
];

interface ReviewsSplitViewProps {
    reviews: Review[];
    experiences: ReviewExperienceOption[];
    loading: boolean;
    moderatingId: number | null;
    openingEditId: number | null;
    selectedReview: Review | null;
    setSelectedReview: (review: Review | null) => void;
    statusFilter: ReviewStatusFilter;
    onStatusFilterChange: (value: ReviewStatusFilter) => void;
    experienceFilter: string;
    onExperienceFilterChange: (value: string) => void;
    onRefresh: () => void;
    onAdd: () => void;
    onEdit: (review: Review) => void;
    onDelete: (review: Review) => void;
    onApprove: (review: Review) => void;
    onReject: (review: Review) => void;
}

const formatDateTime = (date?: string | null) => (date ? dateFormatTo(date, 'dd MMM yyyy, hh:mm a') : '-');

const experienceLabel = (review: Review) =>
    review.experienceName || (review.experienceId != null ? `Experience #${review.experienceId}` : 'Unknown experience');

const toolbarButton = 'flex items-center justify-center gap-1.5 text-[13px] font-medium px-3 py-1.5 rounded-lg whitespace-nowrap transition-all border border-slate-200 bg-white text-slate-700 dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-light)] dark:hover:border-[var(--accent)] dark:hover:text-[var(--accent)] disabled:opacity-60 disabled:cursor-not-allowed';

/** Approve / reject icon buttons; hidden when the review already has that status. */
const ModerationButtons = ({ review, busy, onApprove, onReject, size = 'sm' }: {
    review: Review;
    busy: boolean;
    onApprove: (review: Review) => void;
    onReject: (review: Review) => void;
    size?: 'sm' | 'lg';
}) => {
    if (size === 'lg') {
        return (
            <div className="flex flex-wrap items-center gap-2">
                {review.status !== 'APPROVED' && (
                    <button
                        onClick={() => onApprove(review)}
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[12.5px] font-semibold transition-colors disabled:opacity-60"
                    >
                        {busy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                        Approve
                    </button>
                )}
                {review.status !== 'REJECTED' && (
                    <button
                        onClick={() => onReject(review)}
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-600 dark:text-slate-300 text-[12.5px] font-semibold transition-colors hover:border-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 disabled:opacity-60"
                    >
                        <X size={14} />
                        Reject
                    </button>
                )}
            </div>
        );
    }
    return (
        <>
            {review.status !== 'APPROVED' && (
                <button
                    onClick={(e) => { e.stopPropagation(); onApprove(review); }}
                    disabled={busy}
                    title="Approve"
                    className="w-8 h-8 rounded-lg flex items-center justify-center border border-slate-200 dark:border-gray-700 text-slate-500 dark:text-slate-400 transition-all hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-900/20 dark:hover:text-emerald-400 disabled:opacity-60"
                >
                    {busy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                </button>
            )}
            {review.status !== 'REJECTED' && (
                <button
                    onClick={(e) => { e.stopPropagation(); onReject(review); }}
                    disabled={busy}
                    title="Reject"
                    className="w-8 h-8 rounded-lg flex items-center justify-center border border-slate-200 dark:border-gray-700 text-slate-500 dark:text-slate-400 transition-all hover:border-rose-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20 dark:hover:text-rose-400 disabled:opacity-60"
                >
                    <X size={14} />
                </button>
            )}
        </>
    );
};

export const ReviewsSplitView = ({
    reviews,
    experiences,
    loading,
    moderatingId,
    openingEditId,
    selectedReview,
    setSelectedReview,
    statusFilter,
    onStatusFilterChange,
    experienceFilter,
    onExperienceFilterChange,
    onRefresh,
    onAdd,
    onEdit,
    onDelete,
    onApprove,
    onReject,
}: ReviewsSplitViewProps) => {

    const columns = [
        {
            header: 'Review',
            accessorKey: 'title',
            className: 'w-[34%] min-w-[240px] px-3 text-left',
            render: (rev: Review) => (
                <div className="flex flex-col min-w-0">
                    <span className="text-[13.5px] font-bold text-slate-800 dark:text-slate-100 truncate max-w-[380px]" title={rev.title || rev.comment}>
                        {rev.title || rev.comment || 'Untitled review'}
                    </span>
                    {rev.title && rev.comment && (
                        <span className="text-[11.5px] text-slate-400 truncate max-w-[380px]" title={rev.comment}>{rev.comment}</span>
                    )}
                </div>
            )
        },
        {
            header: 'Experience',
            accessorKey: 'experienceName',
            className: 'w-[18%] min-w-[150px] px-3 text-left text-[12.5px] font-medium text-slate-600 dark:text-slate-300',
            render: (rev: Review) => <span className="truncate block max-w-[220px]" title={experienceLabel(rev)}>{experienceLabel(rev)}</span>
        },
        {
            header: 'Rating',
            accessorKey: 'rating',
            className: 'w-[12%] min-w-[110px] px-3 text-left',
            render: (rev: Review) => <StarRating rating={rev.rating} size={13} />
        },
        {
            header: 'Reviewer',
            accessorKey: 'reviewerName',
            className: 'w-[14%] min-w-[140px] px-3 text-left',
            render: (rev: Review) => (
                <div className="flex flex-col min-w-0">
                    <span className="text-[12.5px] font-medium text-slate-600 dark:text-slate-300 truncate">{rev.reviewerName || 'Anonymous'}</span>
                    <span className="text-[11px] text-slate-400 truncate">{formatDateTime(rev.createdAt)}</span>
                </div>
            )
        },
        {
            header: 'Status',
            accessorKey: 'status',
            className: 'w-[10%] min-w-[100px] px-3 text-left',
            render: (rev: Review) => <ReviewStatusBadge status={rev.status} />
        },
        {
            header: 'Actions',
            preventRowClick: true,
            className: 'w-[12%] min-w-[180px] px-3 text-right',
            render: (rev: Review) => (
                <div className="flex justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <ModerationButtons review={rev} busy={moderatingId === rev.id} onApprove={onApprove} onReject={onReject} />
                    {openingEditId === rev.id ? (
                        <div className="w-8 h-8 flex items-center justify-center text-slate-400"><Loader2 size={14} className="animate-spin" /></div>
                    ) : (
                        <RowActions onEdit={() => onEdit(rev)} onDelete={() => onDelete(rev)} />
                    )}
                </div>
            )
        }
    ];

    const renderListItem = useCallback((rev: Review, isSelected: boolean) => (
        <div
            className={cn(
                "flex flex-col gap-1 p-3 mb-1 cursor-pointer transition-all duration-200 rounded-lg group relative",
                isSelected ? "bg-[var(--accent-light)]" : "hover:bg-slate-50 dark:hover:bg-gray-800/50"
            )}
        >
            <div className={cn(
                "absolute left-0 top-3 w-1 h-8 rounded-r-md transition-all duration-300",
                isSelected ? "bg-[var(--accent)] opacity-100" : "opacity-0"
            )} />
            <div className="flex items-start justify-between gap-2">
                <span className={cn(
                    "font-semibold text-[13.5px] truncate leading-tight transition-colors",
                    isSelected ? "text-[var(--accent)]" : "text-slate-800 dark:text-slate-100 group-hover:text-[var(--accent)]"
                )}>{rev.title || experienceLabel(rev)}</span>
                <ReviewStatusBadge status={rev.status} className="scale-75 origin-top-right shrink-0" />
            </div>
            <div className="flex items-center gap-2">
                <StarRating rating={rev.rating} size={11} />
                <span className="text-[11px] text-slate-400 truncate">{rev.reviewerName || 'Anonymous'}</span>
            </div>
            {rev.comment && (
                <p className="text-[12px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{rev.comment}</p>
            )}
        </div>
    ), []);

    const renderDetailsPanel = useCallback((rev: Review) => {
        if (!rev) return null;
        return (
            <div className="space-y-3 pb-20 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pr-8">
                    <div className="flex gap-4 min-w-0">
                        <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-gray-800 flex items-center justify-center text-slate-500 dark:text-slate-300 font-bold text-lg shrink-0">
                            {(rev.reviewerName || '?').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight mb-1 break-words">
                                {rev.title || 'Untitled review'}
                            </h2>
                            <div className="flex flex-wrap items-center gap-2">
                                <StarRating rating={rev.rating} size={15} />
                                <span className="text-[12px] font-semibold text-slate-500">{rev.rating}/5</span>
                                <ReviewStatusBadge status={rev.status} />
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <ModerationButtons review={rev} busy={moderatingId === rev.id} onApprove={onApprove} onReject={onReject} size="lg" />
                        <button
                            onClick={() => onEdit(rev)}
                            disabled={openingEditId === rev.id}
                            className={toolbarButton}
                            title="Edit review"
                        >
                            {openingEditId === rev.id ? <Loader2 size={14} className="animate-spin" /> : <Edit2 size={14} />}
                            Edit
                        </button>
                        <button
                            onClick={() => onDelete(rev)}
                            className="flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-gray-700 text-slate-500 transition-all hover:border-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                            title="Delete review"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                </div>

                <div>
                    <SectionLabel>Comment</SectionLabel>
                    <p className="mt-2 text-[13.5px] text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap break-words bg-slate-50 dark:bg-gray-900/40 p-3 rounded-xl border border-slate-100 dark:border-gray-800">
                        {rev.comment || <span className="italic text-slate-400">No comment</span>}
                    </p>
                </div>

                <div>
                    <SectionLabel>Review</SectionLabel>
                    <FieldGrid>
                        <Cell>
                            <FieldLabel>Experience</FieldLabel>
                            <p className="text-[13px] font-semibold text-gray-900 dark:text-gray-100 break-words">{experienceLabel(rev)}</p>
                        </Cell>
                        <Cell>
                            <FieldLabel>Review ID</FieldLabel>
                            <p className="text-[13px] font-semibold text-gray-900 dark:text-gray-100">#{rev.id}</p>
                        </Cell>
                        <Cell>
                            <FieldLabel>Submitted</FieldLabel>
                            <p className="text-[13px] font-semibold text-gray-900 dark:text-gray-100">{formatDateTime(rev.createdAt)}</p>
                        </Cell>
                        <Cell>
                            <FieldLabel>Last updated</FieldLabel>
                            <p className="text-[13px] font-semibold text-gray-900 dark:text-gray-100">{formatDateTime(rev.updatedAt)}</p>
                        </Cell>
                    </FieldGrid>
                </div>

                <div>
                    <SectionLabel>Reviewer</SectionLabel>
                    <FieldGrid>
                        <Cell>
                            <FieldLabel>Name</FieldLabel>
                            <p className="text-[13px] font-semibold text-gray-900 dark:text-gray-100">{rev.reviewerName || 'Anonymous'}</p>
                        </Cell>
                        <Cell>
                            <FieldLabel>Email</FieldLabel>
                            {rev.reviewerEmail ? (
                                <a href={`mailto:${rev.reviewerEmail}`} className="text-[13px] font-semibold text-[var(--accent)] hover:underline break-all">
                                    {rev.reviewerEmail}
                                </a>
                            ) : (
                                <p className="text-[13px] text-slate-400 italic">Not provided</p>
                            )}
                        </Cell>
                        <Cell full>
                            <FieldLabel>Source</FieldLabel>
                            <p className="text-[13px] font-semibold text-gray-900 dark:text-gray-100">
                                {rev.userId ? `Customer (user #${rev.userId})` : 'Added by admin'}
                            </p>
                        </Cell>
                    </FieldGrid>
                </div>
            </div>
        );
    }, [moderatingId, openingEditId, onApprove, onReject, onEdit, onDelete]);

    const experienceOptions = useMemo(
        () => [{ value: '', label: 'All experiences' }, ...experiences.map(e => ({ value: String(e.id), label: e.name }))],
        [experiences]
    );

    const renderStatsRow = useMemo(() => () => {
        const pending = reviews.filter(r => r.status === 'PENDING').length;
        const approved = reviews.filter(r => r.status === 'APPROVED').length;
        const rated = reviews.filter(r => r.rating > 0);
        const average = rated.length ? rated.reduce((sum, r) => sum + r.rating, 0) / rated.length : 0;
        return (
            <div className="flex flex-col gap-2">
                <StatsRow stats={[
                    {
                        icon: <MessageSquareText size={18} style={{ color: 'var(--accent)' }} />,
                        iconBg: 'var(--accent-light)',
                        value: reviews.length,
                        label: 'Total Reviews',
                    },
                    {
                        icon: <Clock size={18} className="text-orange-600 dark:text-orange-400" />,
                        iconBg: 'rgba(249, 115, 22, 0.12)',
                        value: pending,
                        label: 'Pending',
                    },
                    {
                        icon: <ThumbsUp size={18} className="text-emerald-600 dark:text-emerald-400" />,
                        iconBg: 'rgba(16, 185, 129, 0.12)',
                        value: approved,
                        label: 'Approved',
                    },
                    {
                        icon: <Star size={18} className="text-amber-500" fill="currentColor" />,
                        iconBg: 'rgba(245, 158, 11, 0.12)',
                        value: rated.length ? average.toFixed(1) : '-',
                        label: 'Average Rating',
                    },
                ]} />

                {/* Server-side filters: status (approved=) and experience (experienceId=) */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="inline-flex items-center p-0.5 rounded-lg border border-slate-200 bg-white dark:border-gray-700 dark:bg-gray-900">
                        {STATUS_FILTERS.map(f => (
                            <button
                                key={f.value}
                                onClick={() => onStatusFilterChange(f.value)}
                                className={cn(
                                    'px-3 py-1 rounded-md text-[13px] font-medium transition-all',
                                    statusFilter === f.value
                                        ? 'bg-[var(--accent-light)] text-[var(--accent)]'
                                        : 'text-slate-600 dark:text-slate-300 hover:text-[var(--accent)]'
                                )}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                    <div className="w-full sm:w-64">
                        <Dropdown
                            options={experienceOptions}
                            value={experienceFilter}
                            onChange={onExperienceFilterChange}
                            placeholder="All experiences"
                            searchPlaceholder="Search experiences..."
                            className="h-8 text-[13px] rounded-lg border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900"
                        />
                    </div>
                    <button onClick={onRefresh} disabled={loading} className={cn(toolbarButton, 'sm:ml-auto')}>
                        <RefreshCw size={14} className={loading ? 'animate-spin' : undefined} />
                        Refresh
                    </button>
                </div>
            </div>
        );
    }, [reviews, statusFilter, experienceFilter, experienceOptions, loading, onStatusFilterChange, onExperienceFilterChange, onRefresh]);

    const customSearch = useCallback((rev: Review, search: string) => {
        const s = search.toLowerCase();
        return [rev.title, rev.comment, rev.reviewerName, rev.reviewerEmail, rev.experienceName]
            .some(v => v?.toLowerCase().includes(s));
    }, []);

    return (
        <CrudSplitViewLayout
            data={reviews}
            loading={loading}
            resourceName="Review"
            resourceNamePlural="Reviews"
            selectedItem={selectedReview}
            onSelectItem={setSelectedReview}
            columns={columns}
            keyExtractor={(rev: Review) => rev.id}
            renderListItem={renderListItem}
            tabs={[{ id: 'details', label: 'Review Details' }]}
            renderDetailsPanel={renderDetailsPanel}
            renderStatsRow={renderStatsRow}
            customSearch={customSearch}
            onAdd={onAdd}
            emptyStateIcon="⭐"
        />
    );
};
