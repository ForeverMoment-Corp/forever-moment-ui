import { useState, useEffect, useCallback } from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { ExperienceForm, type ExperiencePayload } from './ExperienceForm';
import { DeleteModal } from '@/components/common/DeleteModal';
import { ExperienceSplitView } from './ExperienceSplitView';
import toast from 'react-hot-toast';
import * as types from '@/features/experience/store/action-types';
import '../../css/styles.scss';

export interface ExperienceType extends ExperiencePayload {
    id: number;
    title?: string;
    category?: string;
    price?: string;
    status?: string;
}

interface ExperienceProps {
    data: ExperienceType[] | null;
    selectedExperienceDetail: any;
    loading: boolean;
    error: string | null;
    status: string;
    subCategories: any[];
    inclusions: any[];
    cancellationPolicies: any[];
    locations: any[];
    getExperienceData: () => void;
    getExperienceById: (id: number) => Promise<any>;
    getSubCategoryData: () => void;
    getInclusionData: () => void;
    getCancellationPolicyData: () => void;
    getAddonData: () => void;
    createExperience: (data: ExperiencePayload) => Promise<any>;
    updateExperience: (id: number, data: ExperiencePayload) => Promise<any>;
    deleteExperience: (id: number) => Promise<any>;
    resetStatus: () => void;
    toggleCancellationPolicy: (experienceId: number, policyId: number, isAssociate: boolean) => Promise<any>;
    toggleInclusion: (experienceId: number, inclusionId: number, isAssociate: boolean) => Promise<any>;
    reorderExperience: (data: { id: number; newPosition: number }) => Promise<any>;
    getLocationData: () => void;
    onAssociateLocation: (experienceId: number, locationId: number, data: any) => void;
    onUpdateLocation: (experienceId: number, locationId: number, data: any) => void;
    onDisassociateLocation: (experienceId: number, locationId: number) => void;
    onToggleExperienceLocation: (experienceId: number, locationId: number, mapperId: number) => void;
    onAssociateLocationTimeSlot: (experienceId: number, locationId: number, timeSlotId: number, data: any) => void;
    onUpdateLocationTimeSlot: (experienceId: number, locationId: number, timeSlotId: number, data: any) => void;
    onDisassociateLocationTimeSlot: (experienceId: number, locationId: number, timeSlotId: number) => void;
    onBulkAttachLocationTimeSlots: (experienceId: number, locationId: number, data: any) => void;
    onToggleLocationTimeSlot: (experienceId: number, locationId: number, mapperId: number) => void;
    addons: any[];
    toggleAddon: (experienceId: number, addonId: number, isAssociate: boolean, data?: any) => Promise<any>;
    experienceAddons: any[];
    addonsLoading: boolean;
    getExperienceAddons: (experienceId: number) => Promise<any>;
    slots: any[];
    getSlotData: () => void;
    toggleExperienceActive: (id: number) => Promise<any>;
    toggleExperienceFeatured: (id: number) => Promise<any>;
    images: any[];
    getImages: () => void;
    experienceMedia: any[];
    getExperienceMedia: (experienceId: number) => Promise<any>;
    bulkAttachMedia: (experienceId: number, data: { items: any[] }) => Promise<any>;
    disassociateMedia: (experienceId: number, mediaId: number) => Promise<any>;
    setPrimaryMedia: (experienceId: number, mediaId: number, current?: any) => Promise<any>;
    updateMediaAttachment: (experienceId: number, mediaId: number, data: any) => Promise<any>;
    toggleMediaActive: (experienceId: number, mapperId: number) => Promise<any>;
    uploadExperienceMedia: (experienceId: number, file: File, attach?: any, metadata?: Record<string, any>, refresh?: boolean) => Promise<any>;
    promotions: any[];
    experiencePromotions: any[];
    promotionsLoading: boolean;
    getPromotionsData: () => void;
    getExperiencePromotions: (experienceId: number) => Promise<any>;
    togglePromotion: (experienceId: number, couponId: number, isAssociate: boolean) => Promise<any>;
    getExperiencesBySubCategory: (subCategoryId: number) => Promise<any[]>;
    getExperienceBySlug: (slug: string) => Promise<any | null>;
}

const Experience = ({
    data,
    selectedExperienceDetail,
    loading,
    error,
    status,
    subCategories,
    inclusions,
    cancellationPolicies,
    getExperienceData,
    getExperienceById,
    getSubCategoryData,
    getInclusionData,
    getCancellationPolicyData,
    createExperience,
    updateExperience,
    deleteExperience,
    resetStatus,
    toggleCancellationPolicy,
    toggleInclusion,
    reorderExperience,
    locations,
    getLocationData,
    onAssociateLocation,
    onUpdateLocation,
    onDisassociateLocation,
    onToggleExperienceLocation,
    onAssociateLocationTimeSlot,
    onUpdateLocationTimeSlot,
    onDisassociateLocationTimeSlot,
    onBulkAttachLocationTimeSlots,
    onToggleLocationTimeSlot,
    getAddonData,
    addons,
    toggleAddon,
    experienceAddons,
    addonsLoading,
    getExperienceAddons,
    slots,
    getSlotData,
    toggleExperienceActive,
    toggleExperienceFeatured,
    images,
    getImages,
    experienceMedia,
    getExperienceMedia,
    bulkAttachMedia,
    disassociateMedia,
    setPrimaryMedia,
    updateMediaAttachment,
    toggleMediaActive,
    uploadExperienceMedia,
    promotions,
    experiencePromotions,
    promotionsLoading,
    getPromotionsData,
    getExperiencePromotions,
    togglePromotion,
    getExperiencesBySubCategory,
    getExperienceBySlug,
}: ExperienceProps) => {

    const [experiences, setExperiences] = useState<ExperienceType[]>([]);
    const [selectedExperience, setSelectedExperience] = useState<ExperienceType | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    // Server-side sub-category filter: null = all experiences (GET /admin/experiences).
    const [subCategoryFilter, setSubCategoryFilter] = useState<number | null>(null);
    const [subCategoryExperiences, setSubCategoryExperiences] = useState<ExperienceType[] | null>(null);
    const [subCategoryLoading, setSubCategoryLoading] = useState(false);

    useEffect(() => {
        getExperienceData();
        getSubCategoryData();
        getInclusionData();
        getCancellationPolicyData();
        getLocationData();
        getAddonData();
        getSlotData();
        getPromotionsData();
    }, [getExperienceData, getSubCategoryData, getInclusionData, getCancellationPolicyData, getLocationData, getAddonData, getSlotData, getPromotionsData]);

    useEffect(() => {
        if (data && Array.isArray(data)) {
            setExperiences(data);
        }
    }, [data]);

    // (Re)load the filtered list when the filter changes and whenever the full list is refreshed
    // after a mutation (create/update/delete/toggle), so the filtered view stays current.
    useEffect(() => {
        if (subCategoryFilter == null) {
            setSubCategoryExperiences(null);
            return;
        }
        let cancelled = false;
        setSubCategoryLoading(true);
        getExperiencesBySubCategory(subCategoryFilter)
            .then((list) => { if (!cancelled) setSubCategoryExperiences(Array.isArray(list) ? list : []); })
            .catch((err: any) => {
                if (cancelled) return;
                setSubCategoryExperiences([]);
                const status = err?.response?.status;
                // 404/5xx are already toasted by the global HTTP interceptor.
                if (!(status === 404 || status === 405 || status === 409 || status >= 500)) {
                    toast.error(err?.response?.data?.message || 'Failed to load experiences for this sub-category');
                }
            })
            .finally(() => { if (!cancelled) setSubCategoryLoading(false); });
        return () => { cancelled = true; };
    }, [subCategoryFilter, data, getExperiencesBySubCategory]);

    const checkSlug = useCallback((slug: string) => getExperienceBySlug(slug), [getExperienceBySlug]);

    useEffect(() => {
        if (error) {
            toast.error(error);
            resetStatus();
        }
        if (status === types.CREATE_EXPERIENCE_SUCCESS) {
            toast.success('Experience created successfully');
            resetStatus();
            handleCloseModal();
        }
        if (status === types.UPDATE_EXPERIENCE_SUCCESS) {
            toast.success('Experience updated successfully');
            resetStatus();
            handleCloseModal();
            // Refresh currently selected experience details to reflect inline edits
            if (selectedExperience) {
                getExperienceById(selectedExperience.id).catch(err => console.error("Failed to refresh details", err));
            }
        }
        if (status === types.DELETE_EXPERIENCE_SUCCESS) {
            toast.success('Experience deleted successfully');
            resetStatus();
            setIsDeleteModalOpen(false);
            if (selectedExperience?.id === deleteId) setSelectedExperience(null);
        }
        if (status === types.TOGGLE_ADDON_SUCCESS) {
            toast.success('Add-on association updated');
            resetStatus();
        }
    }, [error, status, resetStatus, selectedExperience, deleteId]);

    const handleOpenModal = async (exp: ExperienceType | null = null) => {
        if (exp) {
            setEditingId(exp.id);
            try {
                await getExperienceById(exp.id);
            } catch (err) {
                return;
            }
        } else {
            setEditingId(null);
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingId(null);
    };

    const handleFormSubmit = async (submitData: ExperiencePayload) => {
        if (editingId) {
            await updateExperience(editingId, submitData);
        } else {
            const maxOrder = experiences.length > 0
                ? Math.max(...experiences.map((e: ExperienceType) => e.displayOrder || 0))
                : -1;
            const newDisplayOrder = Math.max(0, maxOrder + 1);
            await createExperience({ ...submitData, displayOrder: newDisplayOrder });
        }
    };

    const handleDeleteClick = (id: number) => {
        setDeleteId(id);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (deleteId) {
            deleteExperience(deleteId);
        }
    };

    const handleDragReorder = async (newOrder: ExperienceType[], activeId: string | number, _overId: string | number) => {
        setExperiences(newOrder);

        const movedItem = experiences.find(e => String(e.id) === String(activeId));

        if (!movedItem) {
            console.error('Could not find moved item');
            return;
        }

        const newIndex = newOrder.findIndex(e => String(e.id) === String(activeId));

        if (newIndex === -1) {
            console.error('Could not find item in new order');
            return;
        }

        try {
            await reorderExperience({
                id: movedItem.id,
                newPosition: newIndex + 1
            });
            toast.success('Experience reordered successfully');
        } catch (error) {
            console.error('Failed to reorder', error);
            toast.error('Failed to reorder experience');
            getExperienceData(); // Revert on failure
        }
    };

    return (
        <div className="experience-page-container w-full h-full flex flex-col">
            <ExperienceSplitView
                experiences={subCategoryFilter != null ? (subCategoryExperiences || []) : experiences}
                subCategoryFilter={subCategoryFilter}
                onSubCategoryFilterChange={setSubCategoryFilter}
                handleOpenModal={handleOpenModal}
                handleDeleteClick={handleDeleteClick}
                selectedExperience={selectedExperience}
                setSelectedExperience={async (exp: ExperienceType | null) => {
                    setSelectedExperience(exp);
                    if (exp) {
                        try {
                            await getExperienceById(exp.id);
                        } catch (err) {
                            console.error("Failed to load details", err);
                        }
                    }
                }}
                loading={loading || subCategoryLoading}
                experienceDetail={selectedExperienceDetail}
                inclusions={inclusions}
                cancellationPolicies={cancellationPolicies}
                subCategories={subCategories}
                toggleCancellationPolicy={toggleCancellationPolicy}
                toggleInclusion={toggleInclusion}
                updateExperience={updateExperience}
                // Positions are global, so drag reorder is only offered on the unfiltered list.
                handleDragReorder={subCategoryFilter == null ? handleDragReorder : undefined}
                locations={locations}
                onAssociateLocation={onAssociateLocation}
                onUpdateLocation={onUpdateLocation}
                onDisassociateLocation={onDisassociateLocation}
                onToggleExperienceLocation={onToggleExperienceLocation}
                onAssociateLocationTimeSlot={onAssociateLocationTimeSlot}
                onUpdateLocationTimeSlot={onUpdateLocationTimeSlot}
                onDisassociateLocationTimeSlot={onDisassociateLocationTimeSlot}
                onBulkAttachLocationTimeSlots={onBulkAttachLocationTimeSlots}
                onToggleLocationTimeSlot={onToggleLocationTimeSlot}
                addons={addons}
                toggleAddon={toggleAddon}
                experienceAddons={experienceAddons}
                addonsLoading={addonsLoading}
                getExperienceAddons={getExperienceAddons}
                slots={slots}
                toggleExperienceActive={toggleExperienceActive}
                toggleExperienceFeatured={toggleExperienceFeatured}
                images={images}
                getImages={getImages}
                experienceMedia={experienceMedia}
                getExperienceMedia={getExperienceMedia}
                bulkAttachMedia={bulkAttachMedia}
                disassociateMedia={disassociateMedia}
                setPrimaryMedia={setPrimaryMedia}
                updateMediaAttachment={updateMediaAttachment}
                toggleMediaActive={toggleMediaActive}
                uploadExperienceMedia={uploadExperienceMedia}
                promotions={promotions}
                experiencePromotions={experiencePromotions}
                promotionsLoading={promotionsLoading}
                getExperiencePromotions={getExperiencePromotions}
                togglePromotion={togglePromotion}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingId ? 'Edit Experience' : 'Add Experience'}
                className="sm:max-w-5xl w-[95vw]"
                footer={
                    <div className='flex justify-end gap-3 w-full'>
                        <Button type='button' variant='secondary' onClick={handleCloseModal} disabled={loading}>Cancel</Button>
                        <Button type='submit' form="experience-form" variant='default' disabled={loading}>
                            {loading ? 'Saving...' : (editingId ? 'Save Changes' : 'Create Experience')}
                        </Button>
                    </div>
                }
            >
                <ExperienceForm
                    initialData={editingId && selectedExperienceDetail ? {
                        name: selectedExperienceDetail.name || '',
                        slug: selectedExperienceDetail.slug || '',
                        tagName: selectedExperienceDetail.tagName || '',
                        basePrice: selectedExperienceDetail.basePrice || 0,
                        displayOrder: selectedExperienceDetail.displayOrder || 0,
                        isFeatured: selectedExperienceDetail.isFeatured || false,
                        isActive: selectedExperienceDetail.isActive ?? true,
                        subCategoryId: selectedExperienceDetail.subCategoryId || 0,
                        shortDescription: selectedExperienceDetail.detail?.shortDescription || '',
                        description: selectedExperienceDetail.detail?.description || '',
                        durationMinutes: selectedExperienceDetail.detail?.durationMinutes || 0,
                        maxCapacity: selectedExperienceDetail.detail?.maxCapacity || 0,
                        minAge: selectedExperienceDetail.detail?.minAge || 0,
                        completionTime: selectedExperienceDetail.detail?.completionTime || 0,
                        minHours: selectedExperienceDetail.detail?.minHours || 0,
                        termsConditions: selectedExperienceDetail.detail?.termsConditions || '',
                        whatToBring: selectedExperienceDetail.detail?.whatToBring || '',
                    } : undefined}
                    onSubmit={handleFormSubmit}
                    isLoading={loading}
                    subCategories={subCategories}
                    experienceId={editingId}
                    checkSlug={checkSlug}
                />
            </Modal>

            <DeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                itemType="Experience"
                title='Delete Experience'
                description='This will permanently delete the experience. Are you sure?'
            />
        </div>
    );
};

export default Experience;
