import React from 'react';

interface SectionCardProps {
    title: string;
    description?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
}

/** Card section in the style of the Settings page. */
export const SectionCard = ({ title, description, actions, children }: SectionCardProps) => (
    <div className="bg-white dark:bg-[#0f1117] rounded-lg border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 dark:border-gray-800/60 bg-slate-50/50 dark:bg-gray-900/20 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
            <div className="min-w-0">
                <h2 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 tracking-tight">{title}</h2>
                {description && <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1">{description}</p>}
            </div>
            {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </div>
        <div className="p-4">{children}</div>
    </div>
);

export const toolbarButtonClass = 'inline-flex items-center justify-center gap-1.5 text-[13px] font-medium px-3 py-1.5 rounded-lg whitespace-nowrap transition-all border border-slate-200 bg-white text-slate-700 dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-light)] dark:hover:border-[var(--accent)] dark:hover:text-[var(--accent)] disabled:opacity-60 disabled:cursor-not-allowed';
