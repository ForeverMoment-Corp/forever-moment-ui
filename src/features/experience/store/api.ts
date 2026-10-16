import axios from '@/utils/Http';

export const fetchExperienceData = async () => {
    return await axios.get('/admin/experiences');
};

export const fetchExperienceByIdApi = async (id: number) => {
    return await axios.get(`/admin/experiences/${id}`);
};

/**
 * GET /admin/experiences/subcategory/{subCategoryId} — highlight rows (same shape as the full
 * list). The backend answers 404 when the sub-category has no experiences, so 404 is accepted
 * here (no global error toast) and the caller treats it as an empty list.
 */
export const fetchExperiencesBySubCategoryApi = async (subCategoryId: number) => {
    return await axios.get(`/admin/experiences/subcategory/${subCategoryId}`, {
        validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
    });
};

/**
 * GET /admin/experiences/slug/{slug}. A 404 means the slug is free, so it is accepted as a
 * normal response (status 404) instead of going through the global error toast.
 */
export const fetchExperienceBySlugApi = async (slug: string) => {
    return await axios.get(`/admin/experiences/slug/${encodeURIComponent(slug)}`, {
        validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
    });
};

export const createExperienceApi = async (data: any) => {
    return await axios.post('/admin/experiences', data);
};

export const deleteExperienceApi = async (id: number) => {
    return await axios.delete(`/admin/experiences/${id}`);
};

export const updateExperienceApi = async (id: number, data: any) => {
    return await axios.put(`/admin/experiences/${id}`, data);
};

export const reorderExperienceApi = async (data: { id: number; newPosition: number }) => {
    return await axios.patch('/admin/experiences/reorder', data);
};

export const associateCancellationPolicyApi = async (experienceId: number, policyId: number) => {
    return await axios.post(`/admin/experiences/${experienceId}/cancellation-policies/${policyId}`, {});
};

export const disassociateCancellationPolicyApi = async (experienceId: number, policyId: number) => {
    return await axios.delete(`/admin/experiences/${experienceId}/cancellation-policies/${policyId}`);
};

export const associateInclusionApi = async (experienceId: number, inclusionId: number) => {
    return await axios.post(`/admin/experiences/${experienceId}/inclusions/${inclusionId}`, {});
};

export const disassociateInclusionApi = async (experienceId: number, inclusionId: number) => {
    return await axios.delete(`/admin/experiences/${experienceId}/inclusions/${inclusionId}`);
};

export const associateLocationApi = async (experienceId: number, locationId: number, data: any) => {
    return await axios.post(`/admin/locations/${locationId}/experiences/${experienceId}`, data);
};

export const updateExperienceLocationApi = async (experienceId: number, locationId: number, data: any) => {
    return await axios.put(`/admin/locations/${locationId}/experiences/${experienceId}`, data);
};

export const disassociateLocationApi = async (experienceId: number, locationId: number) => {
    return await axios.delete(`/admin/locations/${locationId}/experiences/${experienceId}`);
};

export const toggleExperienceLocationApi = async (locationId: number, mapperId: number) =>
    await axios.patch(`/admin/locations/${locationId}/experiences/${mapperId}/toggle`);

export const associateLocationTimeSlotApi = async (experienceId: number, locationId: number, timeSlotId: number, data: any) => {
    return await axios.post(`/admin/experiences/${experienceId}/locations/${locationId}/timeslots/${timeSlotId}`, data);
};

export const updateLocationTimeSlotApi = async (experienceId: number, locationId: number, timeSlotId: number, data: any) => {
    return await axios.put(`/admin/experiences/${experienceId}/locations/${locationId}/timeslots/${timeSlotId}`, data);
};

export const bulkAttachLocationTimeSlotsApi = async (experienceId: number, locationId: number, data: any) => {
    return await axios.post(`/admin/experiences/${experienceId}/locations/${locationId}/timeslots/bulk-attach`, data);
};

export const toggleLocationTimeSlotApi = async (experienceId: number, locationId: number, mapperId: number) => {
    return await axios.patch(`/admin/experiences/${experienceId}/locations/${locationId}/timeslots/${mapperId}/toggle`);
};

export const disassociateLocationTimeSlotApi = async (experienceId: number, locationId: number, timeSlotId: number) => {
    return await axios.delete(`/admin/experiences/${experienceId}/locations/${locationId}/timeslots/${timeSlotId}`);
};

export const fetchExperienceAddonsApi = async (experienceId: number) => {
    return await axios.get(`/admin/experiences/${experienceId}/addons`);
};

export const associateAddonApi = async (experienceId: number, addonId: number, data: any) => {
    return await axios.post(`/admin/experiences/${experienceId}/addons/${addonId}`, {}, { params: data });
};

export interface BulkAttachAddonItem {
    addonId: number;
    priceOverride?: number;
    isFree?: boolean;
}

/** POST /admin/experiences/{experienceId}/addons/bulk-attach — returns `{ attached: [], skipped: [] }`. */
export const bulkAttachAddonsApi = async (experienceId: number, items: BulkAttachAddonItem[]) => {
    return await axios.post(`/admin/experiences/${experienceId}/addons/bulk-attach`, { items });
};

export const disassociateAddonApi = async (experienceId: number, addonId: number) => {
    return await axios.delete(`/admin/experiences/${experienceId}/addons/${addonId}`);
};

export const toggleExperienceActiveApi = async (id: number) => {
    return await axios.patch(`/admin/experiences/${id}/toggle-active`);
};

export const toggleExperienceFeaturedApi = async (id: number) => {
    return await axios.patch(`/admin/experiences/${id}/toggle-featured`);
};

export const bulkAttachExperienceMediaApi = async (experienceId: number, data: { items: any[] }) => {
    return await axios.post(`/admin/experiences/${experienceId}/media/bulk-attach`, data);
};

export const disassociateExperienceMediaApi = async (experienceId: number, mediaId: number) => {
    return await axios.delete(`/admin/experiences/${experienceId}/media/${mediaId}`);
};

export const fetchExperienceMediaApi = async (experienceId: number) => {
    return await axios.get(`/admin/experiences/${experienceId}/media`);
};

export const attachExperienceMediaApi = async (experienceId: number, mediaId: number, data: any) => {
    return await axios.post(`/admin/experiences/${experienceId}/media/${mediaId}`, data);
};

export const updateExperienceMediaApi = async (experienceId: number, mediaId: number, data: any) => {
    return await axios.put(`/admin/experiences/${experienceId}/media/${mediaId}`, data);
};

export const toggleExperienceMediaActiveApi = async (experienceId: number, mapperId: number) => {
    return await axios.patch(`/admin/experiences/${experienceId}/media/${mapperId}/toggle`);
};

/**
 * POST /admin/experiences/{experienceId}/media/upload — multipart upload that stores the image
 * and attaches it to the experience in one call. The file goes under the `file` field, the
 * attachment options (displayOrder, isPrimary, altText, isActive) under a JSON `attach` part,
 * and any extra storage metadata is read from request params.
 */
export const uploadExperienceMediaApi = async (
    experienceId: number,
    file: File,
    attach: { displayOrder?: number; isPrimary?: boolean; altText?: string; isActive?: boolean } = {},
    metadata: Record<string, any> = {}
) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('attach', new Blob([JSON.stringify(attach)], { type: 'application/json' }));

    return await axios.post(`/admin/experiences/${experienceId}/media/upload`, formData, {
        params: metadata,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};

export const fetchExperiencePrimaryMediaApi = async (experienceId: number) => {
    return await axios.get(`/admin/experiences/${experienceId}/media/primary`);
};

/**
 * Pincode whitelist on an experience-location mapping. An empty list means the mapping is
 * unrestricted — serviceable at every pincode of its location.
 */
export const fetchExperienceLocationPincodesApi = async (mapperId: number) => {
    return await axios.get(`/admin/locations/experience-mappings/${mapperId}/pincodes`);
};

export type PincodeRestrictionMode = 'WHITELIST' | 'BLACKLIST';

/**
 * Replaces the whole restriction set; an empty array clears every restriction.
 * `mode` WHITELIST (backend default) allows only the selected pincodes, BLACKLIST excludes them.
 * Omitting `mode` keeps the previous request (no query param → backend default WHITELIST).
 */
export const replaceExperienceLocationPincodesApi = async (mapperId: number, pincodeIds: number[], mode?: PincodeRestrictionMode) => {
    return await axios.put(
        `/admin/locations/experience-mappings/${mapperId}/pincodes`,
        pincodeIds,
        mode ? { params: { mode } } : undefined
    );
};

export const removeExperienceLocationPincodeApi = async (mapperId: number, pincodeId: number) => {
    return await axios.delete(`/admin/locations/experience-mappings/${mapperId}/pincodes/${pincodeId}`);
};

export const fetchExperiencePromotionsApi = async (experienceId: number) => {
    return await axios.get(`/admin/coupons/experiences/${experienceId}`);
};

export const attachExperiencePromotionApi = async (experienceId: number, couponId: number) => {
    return await axios.post(`/admin/coupons/experiences/${experienceId}/attach/${couponId}`);
};

export const detachExperiencePromotionApi = async (experienceId: number, couponId: number) => {
    return await axios.delete(`/admin/coupons/experiences/${experienceId}/detach/${couponId}`);
};

