import { useState } from 'react';
import { Filter, Link2, Loader2, X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface SubCategoryToolbarProps {
    categories: any[];
    categoryFilter: number | null;
    setCategoryFilter: (categoryId: number | null) => void;
    /** Rows returned by the server category filter; null while loading or when unfiltered. */
    filteredCount: number | null;
    /** Looks a slug up and opens the matching sub-category; resolves false when none matches. */
    onFindBySlug: (slug: string) => Promise<boolean>;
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

/**
 * Server-side controls above the sub-category table:
 *  - Category select: "All" uses GET /admin/subcategories, a category uses
 *    GET /admin/subcategories/category/{id}. Drag reorder is disabled while filtered.
 *  - Find by slug: GET /admin/subcategories/slug/{slug} and opens the match. An unknown
 *    slug answers 404, which the axios interceptor already reports as a toast.
 */
export const SubCategoryToolbar = ({
    categories,
    categoryFilter,
    setCategoryFilter,
    filteredCount,
    onFindBySlug,
}: SubCategoryToolbarProps) => {
    const [slug, setSlug] = useState('');
    const [finding, setFinding] = useState(false);

    const handleFind = async (e: React.FormEvent) => {
        e.preventDefault();
        const value = slug.trim();
        if (!value || finding) return;
        setFinding(true);
        try {
            const found = await onFindBySlug(value);
            if (found) setSlug('');
        } finally {
            setFinding(false);
        }
    };

    return (
        <div className="flex flex-col md:flex-row md:items-center gap-2 w-full">
            <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5 text-[12px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    <Filter size={14} /> Category
                </span>
                <select
                    value={categoryFilter == null ? '' : String(categoryFilter)}
                    onChange={(e) => setCategoryFilter(e.target.value ? Number(e.target.value) : null)}
                    aria-label="Filter sub categories by category"
                    className={cn(fieldClass, 'min-w-[180px]', categoryFilter != null && 'border-[var(--accent)] text-[var(--accent)]')}
                >
                    <option value="">All categories</option>
                    {(categories || []).map((c: any) => (
                        <option key={c.id} value={String(c.id)}>{c.name}</option>
                    ))}
                </select>
                {categoryFilter != null && (
                    <>
                        <button type="button" onClick={() => setCategoryFilter(null)} className={buttonClass}>
                            <X size={13} /> Clear
                        </button>
                        <span className="text-[12px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {filteredCount == null ? 'Loading…' : `${filteredCount} result${filteredCount === 1 ? '' : 's'} · reordering disabled`}
                        </span>
                    </>
                )}
            </div>

            <form onSubmit={handleFind} className="flex items-center gap-2 md:ml-auto">
                <div className="relative">
                    <Link2 size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        placeholder="Find by slug…"
                        aria-label="Find sub category by slug"
                        className={cn(fieldClass, 'w-full md:w-56 pl-8')}
                    />
                </div>
                <button type="submit" disabled={!slug.trim() || finding} className={buttonClass}>
                    {finding && <Loader2 size={13} className="animate-spin" />}
                    Open
                </button>
            </form>
        </div>
    );
};
