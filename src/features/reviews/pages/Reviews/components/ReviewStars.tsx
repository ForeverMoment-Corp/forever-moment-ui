import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/utils/cn';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { ReviewStatus } from '../../../store/api';

const STAR_INDEXES = [1, 2, 3, 4, 5];

/** Read-only 5-star rating. */
export const StarRating = ({ rating, size = 14, className }: { rating: number; size?: number; className?: string }) => (
    <div className={cn('inline-flex items-center gap-0.5', className)} title={`${rating} out of 5`}>
        {STAR_INDEXES.map(i => (
            <Star
                key={i}
                size={size}
                className={i <= rating ? 'text-amber-400' : 'text-slate-200 dark:text-gray-700'}
                fill="currentColor"
                strokeWidth={0}
            />
        ))}
    </div>
);

/** Clickable 1-5 star picker for the review form. */
export const StarPicker = ({ value, onChange, disabled }: { value: number; onChange: (value: number) => void; disabled?: boolean }) => {
    const [hover, setHover] = useState(0);
    const shown = hover || value;
    return (
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
            {STAR_INDEXES.map(i => (
                <button
                    key={i}
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange(i)}
                    onMouseEnter={() => setHover(i)}
                    aria-label={`${i} star${i > 1 ? 's' : ''}`}
                    className="p-0.5 rounded transition-transform hover:scale-110 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                >
                    <Star
                        size={24}
                        className={i <= shown ? 'text-amber-400' : 'text-slate-200 dark:text-gray-700'}
                        fill="currentColor"
                        strokeWidth={0}
                    />
                </button>
            ))}
            <span className="ml-2 text-[12.5px] font-semibold text-slate-500 dark:text-slate-400">
                {value ? `${value} / 5` : 'Select a rating'}
            </span>
        </div>
    );
};

const STATUS_BADGE: Record<ReviewStatus, { label: string; variant: 'warning' | 'success' | 'error' }> = {
    PENDING: { label: 'Pending', variant: 'warning' },
    APPROVED: { label: 'Approved', variant: 'success' },
    REJECTED: { label: 'Rejected', variant: 'error' },
};

export const ReviewStatusBadge = ({ status, className }: { status: ReviewStatus; className?: string }) => (
    <StatusBadge status={STATUS_BADGE[status].label} variant={STATUS_BADGE[status].variant} className={className} />
);
