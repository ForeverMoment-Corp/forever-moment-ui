import { useState, useRef, useEffect, useMemo } from 'react';
import { cn } from '@/utils/cn';
import { Dropdown } from '@/components/common/Dropdown';
import { EditableStatusBadge } from '@/components/common/EditableStatusBadge';
import { Cell, FieldGrid, FieldLabel, SectionLabel } from '@/components/common/DetailsLayout';
import { TabFooter } from '@/components/common/TabFooter';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { Modal } from '@/components/common/Modal';
import { FolderInput } from 'lucide-react';
import toast from 'react-hot-toast';
import { cleanSlugInput, slugError } from '@/utils/slug';
import type { SubCategoryType } from './SubCategory';

interface SubCategoryDetailsProps {
    subCategory: SubCategoryType;
    categories: any[];
    updateSubCategory: (id: number, data: any) => Promise<any>;
    /** PUT /admin/subcategories/{id}/associate/{categoryId}; rejects on failure. */
    onMoveToCategory?: (id: number, categoryId: number) => Promise<any>;
    onDirtyChange?: (isDirty: boolean, changes: any[]) => void;
}

export const SubCategoryDetails = ({ subCategory, categories, updateSubCategory, onMoveToCategory, onDirtyChange }: SubCategoryDetailsProps) => {
    const [editingField, setEditingField] = useState<string | null>(null);
    const [moveTarget, setMoveTarget] = useState<string>('');
    const [confirmMove, setConfirmMove] = useState(false);
    const [moving, setMoving] = useState(false);

    // Reset the move picker when another sub-category is opened or after a move lands.
    useEffect(() => {
        setMoveTarget('');
        setConfirmMove(false);
    }, [subCategory.id, subCategory.categoryId]);

    const moveOptions = useMemo(
        () => (categories || [])
            .filter((c: any) => c.id !== subCategory.categoryId)
            .map((c: any) => ({ label: c.name, value: String(c.id) })),
        [categories, subCategory.categoryId]
    );
    const currentCategoryName = categories?.find((c: any) => c.id === subCategory.categoryId)?.name
        || (subCategory as any).categoryName || 'no category';
    const targetCategoryName = categories?.find((c: any) => String(c.id) === moveTarget)?.name || '';

    const handleConfirmMove = async () => {
        if (!onMoveToCategory || !moveTarget) return;
        setMoving(true);
        try {
            await onMoveToCategory(subCategory.id, Number(moveTarget));
            setConfirmMove(false);
            setMoveTarget('');
        } catch {
            // the action reports the error; keep the dialog open so the user can retry or cancel
        } finally {
            setMoving(false);
        }
    };
    const [editValue, setEditValue] = useState<string>('');
    const [isSaving, setIsSaving] = useState(false);
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

    const fieldMapping = useMemo(() => ({
        name: 'Name',
        description: 'Description',
        slug: 'Slug',
        isActive: 'Status',
        categoryId: 'Category'
    }), []);

    const {
        localData,
        updateField,
        isDirty,
        handleDiscard,
        changes
    } = useUnsavedChanges({
        originalData: subCategory,
        fieldMapping,
        onDirtyChange
    });

    useEffect(() => {
        if (editingField && inputRef.current) {
            inputRef.current.focus();
        }
    }, [editingField]);

    const handleEditStart = (field: string, value: string) => {
        setEditingField(field);
        setEditValue(value || '');
    };

    const handleFieldUpdate = (field: keyof SubCategoryType, value: any) => {
        // Slugs are kept URL-safe while typing.
        const next = field === 'slug' ? cleanSlugInput(String(value)) : value;
        setEditValue(next);
        updateField(field, next);
    };

    const handleFinalSave = async () => {
        const slug = (localData.slug || '').trim();
        const problem = slugError(slug, { required: true });
        if (problem) {
            toast.error(`Slug: ${problem}`);
            return;
        }
        setIsSaving(true);
        try {
            await updateSubCategory(subCategory.id, {
                name: localData.name,
                description: localData.description || '',
                slug,
                isActive: localData.isActive,
                categoryId: localData.categoryId
            });
        } catch (error) {
            console.error('Failed to save subcategory changes', error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            setEditingField(null);
        } else if (e.key === 'Escape') {
            setEditingField(null);
        }
    };

    const handleStatusChange = (newStatus: string) => {
        updateField('isActive', newStatus === 'true');
    };

    const handleCategoryChange = (val: string) => {
        if (!val) {
            setEditingField(null);
            return;
        }
        const newCategoryId = Number(val);
        setEditingField(null);
        updateField('categoryId', newCategoryId);
    };

    const renderCellField = (label: string, fieldKey: keyof SubCategoryType, value: any, isTextArea = false) => {
        const isEditing = editingField === fieldKey;

        return (
            <div className={cn('group relative', isTextArea && 'col-span-2')}>
                <FieldLabel>{label}</FieldLabel>
                {isEditing ? (
                    isTextArea ? (
                        <textarea
                            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                            value={editValue}
                            onChange={(e) => handleFieldUpdate(fieldKey, e.target.value)}
                            onBlur={() => setEditingField(null)}
                            onKeyDown={(e) => handleKeyDown(e)}
                            className="w-full text-[13px] font-medium text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 border border-blue-500 rounded-md px-2 py-1 outline-none shadow-sm focus:ring-2 focus:ring-blue-500/20 transition-all min-h-[80px] resize-none leading-relaxed"
                        />
                    ) : (
                        <input
                            ref={inputRef as React.RefObject<HTMLInputElement>}
                            type="text"
                            value={editValue}
                            onChange={(e) => handleFieldUpdate(fieldKey, e.target.value)}
                            onBlur={() => setEditingField(null)}
                            onKeyDown={(e) => handleKeyDown(e)}
                            className="w-full text-[13px] font-medium text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 border border-blue-500 rounded-md px-2 py-1 outline-none shadow-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                        />
                    )
                ) : (
                    <div
                        className={cn(
                            'text-[13px] font-semibold text-gray-900 dark:text-gray-100 cursor-pointer flex gap-2',
                            isTextArea ? 'items-start whitespace-pre-line leading-relaxed' : 'items-center'
                        )}
                        onClick={() => handleEditStart(String(fieldKey), value || '')}
                    >
                        <span className={cn(!value && 'text-slate-400 italic font-normal text-[12px]')}>
                            {value || 'Empty'}
                        </span>
                        <svg className="w-3 h-3 mt-0.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div>
            {/* ── GENERAL ─────────────────────────────── */}
            <SectionLabel>General</SectionLabel>
            <FieldGrid>
                <Cell>
                    {renderCellField('Name', 'name', localData.name)}
                </Cell>

                <Cell>
                    <FieldLabel>Status</FieldLabel>
                    <div className="mt-1 flex items-center">
                        <EditableStatusBadge
                            status={localData.isActive ? 'true' : 'false'}
                            options={[
                                { label: 'Active', value: 'true' },
                                { label: 'Inactive', value: 'false' }
                            ]}
                            onChange={(val) => handleStatusChange(val)}
                        />
                    </div>
                </Cell>

                {/* Category */}
                <Cell full>
                    <div className="group relative">
                        <FieldLabel>Category</FieldLabel>
                        {editingField === 'categoryId' ? (
                            <Dropdown
                                label=""
                                options={categories?.map((c: any) => ({ label: c.name, value: String(c.id) })) || []}
                                value={String(localData.categoryId || '')}
                                onChange={handleCategoryChange}
                                placeholder="Select Category"
                                searchable={true}
                            />
                        ) : (
                            <div
                                className="flex items-center gap-2 cursor-pointer"
                                onClick={() => setEditingField('categoryId')}
                            >
                                <span className="text-[13px] font-semibold text-gray-900 dark:text-gray-100">
                                    {categories?.find((c: any) => c.id === localData.categoryId)?.name || <span className="text-slate-400 italic font-normal text-[12px]">Not specified</span>}
                                </span>
                                <svg className="w-3 h-3 mt-0.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                            </div>
                        )}
                    </div>
                </Cell>

                {/* Slug: required by the backend; the customer URL is /collection/<slug>-<id>. */}
                <Cell full>
                    {renderCellField('Slug', 'slug', localData.slug)}
                    <p className="mt-1 text-[11px] text-slate-400">URL: /collection/{localData.slug || '…'}-{subCategory.id}</p>
                </Cell>
            </FieldGrid>

            {onMoveToCategory && (
                <>
                    <SectionLabel>Move to Category</SectionLabel>
                    <div className="bg-slate-50 dark:bg-gray-800/50 border border-slate-200 dark:border-gray-700 rounded-xl px-3 py-3 mb-4">
                        <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-2">
                            Currently under <span className="font-semibold text-slate-700 dark:text-slate-200">{currentCategoryName}</span>.
                            Moving applies immediately and does not touch unsaved edits above.
                        </p>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                            <div className="flex-1 min-w-0">
                                <Dropdown
                                    label=""
                                    options={moveOptions}
                                    value={moveTarget}
                                    onChange={(val) => setMoveTarget(val)}
                                    placeholder={moveOptions.length ? 'Select target category' : 'No other categories'}
                                    searchable={true}
                                    disabled={moving || moveOptions.length === 0}
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => setConfirmMove(true)}
                                disabled={!moveTarget || moving}
                                className="h-8 flex items-center justify-center gap-1.5 text-[13px] font-semibold px-3 rounded-lg whitespace-nowrap text-white bg-[var(--accent)] hover:opacity-90 transition-all disabled:opacity-50 disabled:pointer-events-none"
                            >
                                <FolderInput size={14} /> Move
                            </button>
                        </div>
                    </div>
                </>
            )}

            <SectionLabel>Description</SectionLabel>
            <div className="group bg-slate-50 dark:bg-gray-800/50 border border-slate-200 dark:border-gray-700 rounded-xl px-3 py-3">
                <FieldLabel>Description</FieldLabel>
                {editingField === 'description' ? (
                    <textarea
                        ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                        className="w-full text-[13px] text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-blue-500 rounded-md px-2 py-1.5 outline-none shadow-sm focus:ring-2 focus:ring-blue-500/20 transition-all min-h-[80px] resize-none leading-relaxed"
                        value={editValue}
                        onChange={(e) => handleFieldUpdate('description', e.target.value)}
                        onBlur={() => setEditingField(null)}
                        onKeyDown={(e) => handleKeyDown(e)}
                    />
                ) : (
                    <div
                        className="flex items-start gap-2 cursor-pointer"
                        onClick={() => handleEditStart('description', localData.description || '')}
                    >
                        <p className={cn('text-[13px] leading-relaxed flex-1', localData.description ? 'text-slate-600 dark:text-slate-300' : 'text-slate-400 italic')}>
                            {localData.description || 'Empty'}
                        </p>
                        <svg className="w-3 h-3 mt-0.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                    </div>
                )}
            </div>
            <TabFooter
                isDirty={isDirty}
                isSaving={isSaving}
                onSave={handleFinalSave}
                onDiscard={handleDiscard}
                changes={changes}
            />

            <Modal
                isOpen={confirmMove}
                onClose={() => !moving && setConfirmMove(false)}
                title="Move Sub Category"
                description={`Move "${subCategory.name}" from ${currentCategoryName} to ${targetCategoryName}? It will be listed under the new category right away.`}
                icon={FolderInput}
                variant="warning"
                className="sm:max-w-lg"
                footer={
                    <>
                        <button
                            onClick={() => setConfirmMove(false)}
                            disabled={moving}
                            className="flex-1 py-3 px-3 rounded-xl bg-slate-100 dark:bg-gray-800 text-[14px] font-bold text-slate-600 dark:text-slate-300 transition-all hover:bg-slate-200 dark:hover:bg-gray-700 active:scale-[0.98] disabled:opacity-60"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirmMove}
                            disabled={moving}
                            className="flex-1 py-3 px-3 rounded-xl bg-[var(--accent)] text-[14px] font-bold text-white shadow-sm transition-all hover:opacity-90 hover:-translate-y-px hover:shadow-md active:translate-y-0 active:scale-[0.98] disabled:opacity-60"
                        >
                            {moving ? 'Moving...' : 'Move'}
                        </button>
                    </>
                }
            />
        </div>
    );
};
