import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface MappingActiveRow {
    /** Junction row id — the `mapperId` of the toggle endpoints. */
    mapperId: number;
    title: string;
    subtitle?: string;
    isActive: boolean;
}

interface MappingActiveListProps {
    rows: MappingActiveRow[];
    icon: LucideIcon;
    heading: string;
    /** Calls the PATCH .../{mapperId}/toggle endpoint; rejects on failure. */
    onToggle: (mapperId: number) => Promise<any>;
    emptyLabel?: string;
}

/**
 * Attached category/sub-category ↔ location rows with an "active" switch per row.
 * Attaching and detaching stay in the AssociationList below this; this only flips the
 * visibility flag on an existing mapping.
 */
export const MappingActiveList = ({ rows, icon: Icon, heading, onToggle, emptyLabel = 'Nothing attached yet.' }: MappingActiveListProps) => {
    const [pendingId, setPendingId] = useState<number | null>(null);

    const handleToggle = async (mapperId: number) => {
        if (pendingId != null) return;
        setPendingId(mapperId);
        try {
            await onToggle(mapperId);
        } catch {
            // the action reports the error
        } finally {
            setPendingId(null);
        }
    };

    const activeCount = rows.filter(r => r.isActive).length;

    return (
        <div className="rounded-xl border border-slate-200 dark:border-gray-700 bg-slate-50/60 dark:bg-gray-800/40 px-3 py-2.5">
            <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{heading}</span>
                <span className="text-[12px] text-slate-500 dark:text-slate-400">
                    <strong className="text-slate-700 dark:text-slate-200">{activeCount}</strong> of {rows.length} active
                </span>
            </div>
            {rows.length === 0 ? (
                <p className="text-[12px] text-slate-400 italic py-1">{emptyLabel}</p>
            ) : (
                <div className="max-h-56 overflow-y-auto pr-1 space-y-1.5">
                    {rows.map(row => {
                        const pending = pendingId === row.mapperId;
                        return (
                            <div
                                key={row.mapperId}
                                className="flex items-center gap-3 rounded-lg bg-white dark:bg-gray-900 border border-slate-200/70 dark:border-gray-800 px-2.5 py-2"
                            >
                                <Icon size={15} className={row.isActive ? 'text-[var(--accent)]' : 'text-slate-400'} />
                                <div className="flex-1 min-w-0">
                                    <p className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">{row.title}</p>
                                    {row.subtitle && <p className="text-[11.5px] text-slate-400 truncate">{row.subtitle}</p>}
                                </div>
                                <span className={cn('text-[11.5px] font-medium', row.isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400')}>
                                    {row.isActive ? 'Active' : 'Inactive'}
                                </span>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={row.isActive}
                                    aria-label={`${row.isActive ? 'Deactivate' : 'Activate'} ${row.title}`}
                                    disabled={pendingId != null}
                                    onClick={() => handleToggle(row.mapperId)}
                                    className={cn(
                                        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:opacity-60',
                                        row.isActive ? 'bg-[var(--accent)]' : 'bg-slate-300 dark:bg-slate-600'
                                    )}
                                >
                                    {pending ? (
                                        <Loader2 size={12} className="absolute left-1/2 -translate-x-1/2 animate-spin text-white" />
                                    ) : (
                                        <span
                                            className={cn(
                                                'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform',
                                                row.isActive ? 'translate-x-[18px]' : 'translate-x-0.5'
                                            )}
                                        />
                                    )}
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
