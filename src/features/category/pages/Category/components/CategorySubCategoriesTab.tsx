import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { LayoutGrid, Loader2, RefreshCw } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { getSubCategoriesByCategory } from '@/features/subCategory/store/actions';
import { ITEM_ID_PREFIX } from '@/config/constants';
import type { RootState } from '@/store/store';

interface CategorySubCategoriesTabProps {
    category: any;
}

/**
 * Read-only list of a category's sub-categories, from
 * GET /admin/subcategories/category/{categoryId}. Sub-categories are edited, reordered and
 * moved between categories from the Sub Categories page.
 */
export const CategorySubCategoriesTab = ({ category }: CategorySubCategoriesTabProps) => {
    const dispatch = useDispatch<any>();
    const { byCategory, byCategoryFor, byCategoryLoading } = useSelector((state: RootState) => state.subCategory);
    const categoryId: number | undefined = category?.id;

    useEffect(() => {
        if (categoryId != null) dispatch(getSubCategoriesByCategory(categoryId));
    }, [dispatch, categoryId]);

    const ready = byCategoryFor === categoryId;
    const rows: any[] = ready && Array.isArray(byCategory) ? byCategory : [];
    const loading = byCategoryLoading || !ready;

    if (loading && rows.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-6 text-slate-400">
                <Loader2 className="h-6 w-6 animate-spin" />
                <p className="mt-3 text-[13px]">Loading sub categories…</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3 pb-20">
            <div className="flex items-center justify-between">
                <span className="text-[12px] text-slate-500 dark:text-slate-400">
                    <strong className="text-slate-700 dark:text-slate-200">{rows.length}</strong> sub categor{rows.length === 1 ? 'y' : 'ies'} in {category?.name}
                </span>
                <button
                    type="button"
                    onClick={() => categoryId != null && dispatch(getSubCategoriesByCategory(categoryId))}
                    disabled={byCategoryLoading}
                    className="h-7 flex items-center gap-1.5 text-[12px] font-medium px-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-light)] transition-all disabled:opacity-50"
                >
                    <RefreshCw size={12} className={byCategoryLoading ? 'animate-spin' : ''} /> Refresh
                </button>
            </div>

            {rows.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-slate-400 border border-dashed border-slate-200 dark:border-gray-700 rounded-xl">
                    <LayoutGrid size={28} />
                    <p className="mt-2 text-[13px]">No sub categories under this category yet.</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {rows.map((sc: any) => (
                        <div
                            key={sc.id}
                            className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2.5"
                        >
                            <div className="h-7 px-2 rounded-[6px] flex items-center font-bold text-[11px] shrink-0 bg-slate-100 text-slate-500 border border-slate-200/60 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400">
                                {`${ITEM_ID_PREFIX}-${sc.id}`}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">{sc.name}</p>
                                <p className="text-[12px] text-slate-400 truncate font-mono">{sc.slug || 'no slug'}</p>
                            </div>
                            <StatusBadge isActive={Boolean(sc.isActive)} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
