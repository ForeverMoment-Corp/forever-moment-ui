import type { InputHTMLAttributes, ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Loader2, RotateCcw, SearchX } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/common/Select';
import { cn } from '@/utils/cn';

/**
 * Compact server-side filter/paging controls for admin list pages (bookings, payments).
 * Rendered inside CrudSplitViewLayout's `renderStatsRow`, whose own Filters/Sort buttons
 * only act on the client-side page.
 */

const controlClass =
    'h-8 rounded-lg border border-slate-200 bg-white text-[13px] text-slate-700 dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300 focus:outline-none focus:border-[var(--accent)] focus:ring-[3px] focus:ring-[var(--accent-ring)]';

export const ToolbarRow = ({ children }: { children: ReactNode }) => (
    <div className="flex flex-wrap items-end gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-gray-800 dark:bg-gray-900">
        {children}
    </div>
);

export const ToolbarField = ({ label, children, className }: { label: string; children: ReactNode; className?: string }) => (
    <label className={cn('flex flex-col gap-1 min-w-0', className)}>
        <span className="text-[10px] font-semibold tracking-[0.08em] uppercase text-slate-400 dark:text-slate-500">{label}</span>
        {children}
    </label>
);

interface ChipOption<V extends string> {
    value: V;
    label: string;
}

/** Multi-select chips; an empty selection means "all". */
export function StatusChips<V extends string>({
    options,
    selected,
    onChange,
}: {
    options: ChipOption<V>[];
    selected: V[];
    onChange: (next: V[]) => void;
}) {
    const toggle = (value: V) =>
        onChange(selected.includes(value) ? selected.filter(v => v !== value) : [...selected, value]);
    return (
        <div className="flex flex-wrap items-center gap-1">
            <button
                type="button"
                onClick={() => onChange([])}
                className={cn(
                    'h-8 px-2.5 rounded-lg border text-[12.5px] font-medium transition-colors',
                    selected.length === 0
                        ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)]'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300'
                )}
            >
                All
            </button>
            {options.map(o => {
                const active = selected.includes(o.value);
                return (
                    <button
                        key={o.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggle(o.value)}
                        className={cn(
                            'h-8 px-2.5 rounded-lg border text-[12.5px] font-medium transition-colors',
                            active
                                ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)]'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300'
                        )}
                    >
                        {o.label}
                    </button>
                );
            })}
        </div>
    );
}

export const ToolbarSelect = ({
    value,
    onChange,
    options,
    className,
    ariaLabel,
}: {
    value: string;
    onChange: (value: string) => void;
    options: { value: string; label: string }[];
    className?: string;
    ariaLabel?: string;
}) => (
    <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={ariaLabel} className={cn(controlClass, 'w-full px-2.5', className)}>
            <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
            {options.map(o => (
                <SelectItem key={o.value} value={o.value} className="text-[13px]">
                    {o.label}
                </SelectItem>
            ))}
        </SelectContent>
    </Select>
);

export const ToolbarInput = ({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) => (
    <input {...props} className={cn(controlClass, 'w-full px-2.5 placeholder-[#b0b4be]', className)} />
);

export const ResetButton = ({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg border border-slate-200 bg-white text-[13px] font-medium text-slate-600 transition-all hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-light)] disabled:opacity-50 disabled:pointer-events-none dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300"
    >
        <RotateCcw size={13} />
        Reset
    </button>
);

/** Prev / next server paging with "page X of Y". `page` is zero-based. */
export const Pager = ({
    page,
    totalPages,
    totalElements,
    label,
    loading,
    onPageChange,
}: {
    page: number;
    totalPages: number;
    totalElements: number;
    label: string;
    loading?: boolean;
    onPageChange: (page: number) => void;
}) => {
    const pages = Math.max(totalPages, 1);
    const btn =
        'w-7 h-7 rounded-md border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-500 dark:text-slate-400 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:pointer-events-none';
    return (
        <div className="flex items-center justify-between gap-2 text-[12px] text-slate-500 dark:text-slate-400">
            <span>
                <strong className="font-semibold text-slate-900 dark:text-slate-100">{totalElements.toLocaleString()}</strong> {label}
            </span>
            <div className="flex items-center gap-1.5">
                <button type="button" className={btn} aria-label="Previous page" disabled={loading || page <= 0} onClick={() => onPageChange(page - 1)}>
                    <ChevronLeft size={14} />
                </button>
                {loading && <Loader2 size={13} className="animate-spin text-[var(--accent)]" aria-label="Loading" />}
                <span className="whitespace-nowrap">
                    Page <strong className="font-semibold text-slate-900 dark:text-slate-100">{Math.min(page + 1, pages)}</strong> of{' '}
                    <strong className="font-semibold text-slate-900 dark:text-slate-100">{pages}</strong>
                </span>
                <button type="button" className={btn} aria-label="Next page" disabled={loading || page + 1 >= pages} onClick={() => onPageChange(page + 1)}>
                    <ChevronRight size={14} />
                </button>
            </div>
        </div>
    );
};

/** Shown above the (otherwise generic) empty table when the server returned nothing. */
export const EmptyResultsNotice = ({
    message,
    hint,
    onReset,
    error,
    onRetry,
}: {
    message: string;
    hint?: string;
    onReset?: () => void;
    error?: string | null;
    onRetry?: () => void;
}) => (
    <div className={cn(
        'flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-[13px]',
        error
            ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/40 dark:bg-rose-900/20 dark:text-rose-300'
            : 'border-dashed border-slate-300 bg-slate-50 text-slate-500 dark:border-gray-700 dark:bg-gray-900/60 dark:text-slate-400'
    )}>
        <span className="inline-flex items-center gap-2">
            <SearchX size={16} className="shrink-0" />
            <span>
                <span className="font-semibold">{error || message}</span>
                {!error && hint && <span className="ml-1">{hint}</span>}
            </span>
        </span>
        {error && onRetry ? (
            <button type="button" onClick={onRetry} className="text-[12.5px] font-semibold underline">Retry</button>
        ) : onReset ? (
            <button type="button" onClick={onReset} className="text-[12.5px] font-semibold text-[var(--accent)] hover:underline">Clear filters</button>
        ) : null}
    </div>
);
