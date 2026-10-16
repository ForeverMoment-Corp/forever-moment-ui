import type { SlotServerFilter } from './useSlotServerFilter';
import { Clock, Loader2, Search, X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface SlotFilterToolbarProps {
    filter: SlotServerFilter;
    filtering: boolean;
    resultCount: number | null;
}

const fieldClass =
    'h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] text-slate-700 outline-none transition-all ' +
    'focus:border-[var(--accent)] focus:ring-[3px] focus:ring-[var(--accent-ring)] ' +
    'dark:border-gray-700 dark:bg-gray-900 dark:text-slate-200';

const buttonClass =
    'h-8 flex items-center gap-1.5 text-[13px] font-medium px-3 rounded-lg whitespace-nowrap transition-all border ' +
    'border-slate-200 bg-white text-slate-700 dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300 ' +
    'hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-light)] ' +
    'disabled:opacity-50 disabled:pointer-events-none';

export const SlotFilterToolbar = ({ filter, filtering, resultCount }: SlotFilterToolbarProps) => {
    const { label, setLabel, startTime, setStartTime, endTime, setEndTime, rangeApplied, applyRange, clearRange, active } = filter;
    const rangeInvalid = !startTime || !endTime;
    return (
        <div className="flex flex-col lg:flex-row lg:items-center gap-2 w-full">
            {/* Server label search */}
            <div className="relative flex-1 min-w-0">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Server search by label…"
                    aria-label="Search time slots by label"
                    className={cn(fieldClass, 'w-full pl-8 pr-8')}
                />
                {label && (
                    <button
                        type="button"
                        onClick={() => setLabel('')}
                        aria-label="Clear label search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                        <X size={14} />
                    </button>
                )}
            </div>

            {/* Time range */}
            <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1.5 text-[12px] font-medium text-slate-500 dark:text-slate-400">
                    <Clock size={14} /> Time range
                </span>
                <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    aria-label="Range start time"
                    className={fieldClass}
                />
                <span className="text-slate-400 text-[12px]">to</span>
                <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    aria-label="Range end time"
                    className={fieldClass}
                />
                <button
                    type="button"
                    onClick={applyRange}
                    disabled={rangeInvalid || filtering}
                    className={cn(buttonClass, rangeApplied && 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-light)]')}
                >
                    Apply
                </button>
                {(rangeApplied || startTime || endTime) && (
                    <button type="button" onClick={clearRange} className={buttonClass}>
                        <X size={13} /> Clear
                    </button>
                )}
            </div>

            {active && (
                <span className="flex items-center gap-1.5 text-[12px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {filtering ? (
                        <><Loader2 size={13} className="animate-spin" /> Filtering…</>
                    ) : (
                        <>{resultCount ?? 0} result{resultCount === 1 ? '' : 's'} · reordering disabled</>
                    )}
                </span>
            )}
        </div>
    );
};
