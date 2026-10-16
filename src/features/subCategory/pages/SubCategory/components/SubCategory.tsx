import { useState, useEffect, useMemo } from 'react';
import { Modal } from '@/components/common/Modal';
import { SubCategoryForm, type SubCategoryFormData } from './SubCategoryForm';
import { DeleteModal } from '@/components/common/DeleteModal';
import { SubCategorySplitView } from './SubCategorySplitView';
import toast from 'react-hot-toast';
import * as types from '@/features/subCategory/store/action-types';

interface SubCategoryProps {
    data: any;
    loading: boolean;
    error: string | null;
    status: string;
    getSubCategoryData: () => void;
    categories: any[];
    getCategoryData: () => void;
    locations: any[];
    getLocationData: () => void;
    createSubCategory: (data: any) => void;
    updateSubCategory: (id: number, data: any) => void;
    deleteSubCategory: (id: number) => void;
    associateLocation: (locationId: number, subCategoryId: number, data: any) => void;
    disassociateLocation: (locationId: number, subCategoryId: number) => void;
    resetStatus: () => void;
    subCategoryLocationLinks: any[];
    loadingSubCategoryLinks: boolean;
    getSubCategoryLocationLinks: () => Promise<any>;

    // Images tab — media library plus the sub-category's own attachments.
    images: any[];
    getImages: () => void;
    subCategoryMedia: any[];
    getSubCategoryMedia: (subCategoryId: number) => Promise<any>;
    attachSubCategoryMedia: (subCategoryId: number, data: { items: any[] }) => Promise<any>;
    detachSubCategoryMedia: (subCategoryId: number, mediaId: number) => Promise<any>;
    updateSubCategoryMediaAttachment: (subCategoryId: number, mediaId: number, data: any) => Promise<any>;
    toggleSubCategoryMediaActive: (subCategoryId: number, mapperId: number) => Promise<any>;
    setPrimarySubCategoryMedia: (subCategoryId: number, mediaId: number, current?: any) => Promise<any>;
    uploadSubCategoryMedia: (
        subCategoryId: number,
        file: File,
        attach?: { displayOrder?: number; isPrimary?: boolean; altText?: string; isActive?: boolean },
        metadata?: Record<string, any>,
        refresh?: boolean
    ) => Promise<any>;

    // Reorder, parent category, server category filter and slug lookup.
    reorderSubCategory: (data: { id: number; newPosition: number }) => Promise<any>;
    moveSubCategoryToCategory: (id: number, categoryId: number) => Promise<any>;
    getSubCategoriesByCategory: (categoryId: number) => Promise<any>;
    findSubCategoryBySlug: (slug: string) => Promise<any>;
    byCategory: any[];
    byCategoryFor: number | null;
    byCategoryLoading: boolean;
}

export interface SubCategoryType {
    id: number;
    name: string;
    description?: string;
    /** URL slug; required by the backend on save. */
    slug?: string;
    count: number;
    isActive: boolean;
    categoryId?: number;
    locations?: any[];
}

const SubCategory = ({
    data,
    loading,
    error,
    status,
    getSubCategoryData,
    categories,
    getCategoryData,
    locations,
    getLocationData,
    createSubCategory,
    updateSubCategory,
    deleteSubCategory,
    associateLocation,
    disassociateLocation,
    resetStatus,
    subCategoryLocationLinks,
    loadingSubCategoryLinks,
    getSubCategoryLocationLinks,
    images,
    getImages,
    subCategoryMedia,
    getSubCategoryMedia,
    attachSubCategoryMedia,
    detachSubCategoryMedia,
    updateSubCategoryMediaAttachment,
    toggleSubCategoryMediaActive,
    setPrimarySubCategoryMedia,
    uploadSubCategoryMedia,
    reorderSubCategory,
    moveSubCategoryToCategory,
    getSubCategoriesByCategory,
    findSubCategoryBySlug,
    byCategory,
    byCategoryFor,
    byCategoryLoading
}: SubCategoryProps) => {

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [formData, setFormData] = useState<{ name: string; description: string; slug?: string; isActive: boolean; categoryId?: number }>({ name: '', description: '', isActive: true });

    // const [subCategories, setSubCategories] = useState<SubCategoryType[]>([]);
    const [selectedSubCategory, setSelectedSubCategory] = useState<SubCategoryType | null>(null);

    /** Server-side category filter: null = all (GET /admin/subcategories). */
    const [categoryFilter, setCategoryFilter] = useState<number | null>(null);
    /** Optimistic order shown while a drag reorder is in flight. */
    const [optimisticOrder, setOptimisticOrder] = useState<SubCategoryType[] | null>(null);

    useEffect(() => {
        getSubCategoryData();
        getCategoryData();
        getLocationData();
    }, [getSubCategoryData, getCategoryData, getLocationData]);

    // Re-run the category filter whenever the full list changes (create/update/delete/move/reorder).
    useEffect(() => {
        if (categoryFilter != null) getSubCategoriesByCategory(categoryFilter);
    }, [categoryFilter, data, getSubCategoriesByCategory]);

    // A fresh list from the server supersedes the optimistic drag order.
    useEffect(() => {
        setOptimisticOrder(null);
    }, [data]);

    const visibleSubCategories = useMemo(() => {
        if (categoryFilter != null) return byCategoryFor === categoryFilter ? byCategory : [];
        return optimisticOrder || data || [];
    }, [categoryFilter, byCategory, byCategoryFor, optimisticOrder, data]);

    const handleDragReorder = async (newOrder: SubCategoryType[], activeId: string | number) => {
        setOptimisticOrder(newOrder);
        const newIndex = newOrder.findIndex(sc => String(sc.id) === String(activeId));
        if (newIndex === -1) return;
        try {
            await reorderSubCategory({ id: newOrder[newIndex].id, newPosition: newIndex + 1 });
            toast.success('Sub Category order updated');
        } catch {
            // the action reports the error; drop the optimistic order
            setOptimisticOrder(null);
        }
    };

    const handleMoveToCategory = async (id: number, categoryId: number) => {
        await moveSubCategoryToCategory(id, categoryId);
        const target = categories?.find((c: any) => c.id === categoryId);
        toast.success(`Moved to ${target?.name || 'the selected category'}`);
    };

    /** Opens the sub-category that owns `slug`; returns false when none does. */
    const handleFindBySlug = async (slug: string) => {
        const found = await findSubCategoryBySlug(slug);
        if (!found) return false;
        const fromList = (data || []).find((sc: SubCategoryType) => sc.id === found.id);
        setSelectedSubCategory(fromList || found);
        return true;
    };

    // Keep selectedSubCategory up to date when data array changes
    useEffect(() => {
        if (selectedSubCategory && data) {
            const updated = data.find((sc: SubCategoryType) => sc.id === selectedSubCategory.id);
            if (updated && JSON.stringify(updated) !== JSON.stringify(selectedSubCategory)) {
                setSelectedSubCategory(updated);
            }
        }
    }, [data, selectedSubCategory]);

    useEffect(() => {
        if (status === types.CREATE_SUB_CATEGORY_SUCCESS) {
            toast.success('Sub Category created successfully');
            resetStatus();
            handleCloseModal();
        } else if (status === types.UPDATE_SUB_CATEGORY_SUCCESS) {
            toast.success('Sub Category updated successfully');
            resetStatus();
            getSubCategoryData();
            handleCloseModal();
        } else if (status === types.DELETE_SUB_CATEGORY_SUCCESS) {
            toast.success('Sub Category deleted successfully');
            resetStatus();
            setIsDeleteModalOpen(false);
            setDeleteId(null);
        } else if (status === types.ASSOCIATE_LOCATION_SUCCESS) {
            // The tab rebuilds the association index itself; this only reports the write.
            toast.success('Location associated successfully');
            resetStatus();
        } else if (status === types.DISASSOCIATE_LOCATION_SUCCESS) {
            toast.success('Location disassociated successfully');
            resetStatus();
        }
    }, [status, resetStatus]);


    useEffect(() => {
        if (error) {
            toast.error(error);
        }
    }, [error]);



    // Filter configuration
    // Filter array logic moved to SubCategorySplitView

    const handleOpenModal = (subCategory: SubCategoryType | null = null) => {
        if (subCategory) {
            setEditingId(subCategory.id);
            setFormData({
                name: subCategory.name,
                description: subCategory.description || '',
                slug: subCategory.slug || '',
                isActive: subCategory.isActive,
                categoryId: subCategory.categoryId
            });
        } else {
            setEditingId(null);
            setFormData({ name: '', description: '', isActive: true, categoryId: undefined });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({ name: '', description: '', isActive: true, categoryId: undefined });
        setEditingId(null);
    };

    const handleFormSubmit = (submitData: SubCategoryFormData) => {
        if (editingId) {
            updateSubCategory(editingId, submitData);
        } else {
            createSubCategory(submitData);
        }
    };

    const handleDeleteClick = (id: number) => {
        setDeleteId(id);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (deleteId) {
            deleteSubCategory(deleteId);
        }
    };



    return (
        <div className="subcategory-page-container w-full h-full flex flex-col">
            <SubCategorySplitView
                subCategories={visibleSubCategories}
                categories={categories}
                locations={locations}
                handleOpenModal={handleOpenModal}
                handleDeleteClick={handleDeleteClick}
                selectedSubCategory={selectedSubCategory}
                setSelectedSubCategory={setSelectedSubCategory}
                loading={loading || (categoryFilter != null && byCategoryLoading)}
                updateSubCategory={updateSubCategory}
                handleDragReorder={categoryFilter == null ? handleDragReorder : undefined}
                categoryFilter={categoryFilter}
                setCategoryFilter={setCategoryFilter}
                filteredCount={categoryFilter != null && byCategoryFor === categoryFilter && !byCategoryLoading ? byCategory.length : null}
                onFindBySlug={handleFindBySlug}
                onMoveToCategory={handleMoveToCategory}
                associateLocation={associateLocation}
                disassociateLocation={disassociateLocation}
                getLocationData={getLocationData}
                subCategoryLocationLinks={subCategoryLocationLinks}
                loadingSubCategoryLinks={loadingSubCategoryLinks}
                getSubCategoryLocationLinks={getSubCategoryLocationLinks}
                images={images}
                getImages={getImages}
                subCategoryMedia={subCategoryMedia}
                getSubCategoryMedia={getSubCategoryMedia}
                attachSubCategoryMedia={attachSubCategoryMedia}
                detachSubCategoryMedia={detachSubCategoryMedia}
                updateSubCategoryMediaAttachment={updateSubCategoryMediaAttachment}
                toggleSubCategoryMediaActive={toggleSubCategoryMediaActive}
                setPrimarySubCategoryMedia={setPrimarySubCategoryMedia}
                uploadSubCategoryMedia={uploadSubCategoryMedia}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingId ? 'Edit Sub Category' : 'Add Sub Category'}
            >
                <SubCategoryForm
                    key={isModalOpen ? editingId ?? 'new' : 'closed'}
                    initialData={editingId ? {
                        name: formData.name,
                        description: formData.description,
                        slug: formData.slug,
                        isActive: formData.isActive,
                        categoryId: formData.categoryId
                    } : undefined}
                    onSubmit={handleFormSubmit}
                    onCancel={handleCloseModal}
                    submitLabel={editingId ? 'Update' : 'Save'}
                    categories={categories}
                    loading={loading}
                    existing={data || []}
                    currentId={editingId}
                />
            </Modal>

            <DeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                itemType="Sub Category"
            />
        </div>
    );
};

export default SubCategory;
