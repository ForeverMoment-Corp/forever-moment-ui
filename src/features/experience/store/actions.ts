import * as types from './action-types';
import {
    createExperienceApi, fetchExperienceData, fetchExperienceByIdApi, deleteExperienceApi, updateExperienceApi, reorderExperienceApi,
    associateCancellationPolicyApi, disassociateCancellationPolicyApi,
    associateInclusionApi, disassociateInclusionApi,
    associateLocationApi, updateExperienceLocationApi, disassociateLocationApi, associateLocationTimeSlotApi,
    updateLocationTimeSlotApi, disassociateLocationTimeSlotApi, bulkAttachLocationTimeSlotsApi,
    toggleLocationTimeSlotApi, toggleExperienceLocationApi,
    associateAddonApi, disassociateAddonApi, fetchExperienceAddonsApi, toggleExperienceActiveApi, toggleExperienceFeaturedApi,
    bulkAttachExperienceMediaApi, disassociateExperienceMediaApi, fetchExperienceMediaApi,
    attachExperienceMediaApi, updateExperienceMediaApi, toggleExperienceMediaActiveApi, fetchExperiencePrimaryMediaApi,
    uploadExperienceMediaApi,
    fetchExperienceLocationPincodesApi, replaceExperienceLocationPincodesApi, removeExperienceLocationPincodeApi,
    fetchExperiencePromotionsApi, attachExperiencePromotionApi, detachExperiencePromotionApi,
    fetchExperiencesBySubCategoryApi, fetchExperienceBySlugApi, bulkAttachAddonsApi
} from './api';
import type { BulkAttachAddonItem, PincodeRestrictionMode } from './api';

export const getExperienceData = (isBackground: boolean = false) => async (dispatch: any) => {
    if (!isBackground) {
        dispatch({ type: types.GET_EXPERIENCE_DATA });
    }
    try {
        const response = await fetchExperienceData();
        dispatch({
            type: types.GET_EXPERIENCE_DATA_SUCCESS,
            payload: response.data.response,
        });
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.GET_EXPERIENCE_DATA_FAILURE,
            payload: error.response?.data?.message || 'Failed to fetch experiences',
        });
    }
};

export const getExperienceDataSuccess = (data: any) => ({
    type: types.GET_EXPERIENCE_DATA_SUCCESS,
    payload: data,
});

export const getExperienceDataFailure = (error: string) => ({
    type: types.GET_EXPERIENCE_DATA_FAILURE,
    payload: error,
});

export const getExperienceById = (id: number) => async (dispatch: any) => {
    dispatch({ type: types.GET_EXPERIENCE_BY_ID });
    try {
        const response = await fetchExperienceByIdApi(id);
        dispatch({
            type: types.GET_EXPERIENCE_BY_ID_SUCCESS,
            payload: response.data.response || response.data,
        });
        return response.data.response || response.data;
    } catch (error: any) {
        dispatch({
            type: types.GET_EXPERIENCE_BY_ID_FAILURE,
            payload: error.response?.data?.message || 'Failed to fetch experience details',
        });
        throw error;
    }
};

export const createExperience = (data: any) => async (dispatch: any) => {
    dispatch({ type: types.CREATE_EXPERIENCE });
    try {
        const response = await createExperienceApi(data);
        dispatch({
            type: types.CREATE_EXPERIENCE_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceData());
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.CREATE_EXPERIENCE_FAILURE,
            payload: error.response?.data?.message || 'Failed to create experience',
        });
        throw error;
    }
};

export const deleteExperience = (id: number) => async (dispatch: any) => {
    dispatch({ type: types.DELETE_EXPERIENCE });
    try {
        const response = await deleteExperienceApi(id);
        dispatch({
            type: types.DELETE_EXPERIENCE_SUCCESS,
            payload: id,
        });
        dispatch(getExperienceData());
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.DELETE_EXPERIENCE_FAILURE,
            payload: error.response?.data?.message || 'Failed to delete experience',
        });
        throw error;
    }
};

export const updateExperience = (id: number, data: any) => async (dispatch: any) => {
    dispatch({ type: types.UPDATE_EXPERIENCE });
    try {
        const response = await updateExperienceApi(id, data);
        dispatch({
            type: types.UPDATE_EXPERIENCE_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceData());
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.UPDATE_EXPERIENCE_FAILURE,
            payload: error.response?.data?.message || 'Failed to update experience',
        });
        throw error;
    }
};

export const reorderExperience = (data: { id: number; newPosition: number }) => async (dispatch: any) => {
    dispatch({ type: types.REORDER_EXPERIENCE });
    try {
        const response = await reorderExperienceApi(data);
        dispatch({
            type: types.REORDER_EXPERIENCE_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceData(true));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.REORDER_EXPERIENCE_FAILURE,
            payload: error.response?.data?.message || 'Failed to reorder experience',
        });
        throw error;
    }
};

export const toggleCancellationPolicy = (experienceId: number, policyId: number, isAssociate: boolean) => async (dispatch: any) => {
    dispatch({ type: types.TOGGLE_CANCELLATION_POLICY });
    try {
        let response;
        if (isAssociate) {
            response = await associateCancellationPolicyApi(experienceId, policyId);
        } else {
            response = await disassociateCancellationPolicyApi(experienceId, policyId);
        }
        dispatch({
            type: types.TOGGLE_CANCELLATION_POLICY_SUCCESS,
            payload: response.data,
        });
        // Refresh experience details to strictly reflect server state
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.TOGGLE_CANCELLATION_POLICY_FAILURE,
            payload: error.response?.data?.message || 'Failed to toggle cancellation policy',
        });
        throw error;
    }
};

export const toggleInclusion = (experienceId: number, inclusionId: number, isAssociate: boolean) => async (dispatch: any) => {
    dispatch({ type: types.TOGGLE_INCLUSION });
    try {
        let response;
        if (isAssociate) {
            response = await associateInclusionApi(experienceId, inclusionId);
        } else {
            response = await disassociateInclusionApi(experienceId, inclusionId);
        }
        dispatch({
            type: types.TOGGLE_INCLUSION_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.TOGGLE_INCLUSION_FAILURE,
            payload: error.response?.data?.message || 'Failed to toggle inclusion',
        });
        throw error;
    }
};

export const associateLocation = (experienceId: number, locationId: number, data: any) => async (dispatch: any) => {
    dispatch({ type: types.ASSOCIATE_LOCATION });
    try {
        const response = await associateLocationApi(experienceId, locationId, data);
        dispatch({
            type: types.ASSOCIATE_LOCATION_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.ASSOCIATE_LOCATION_FAILURE,
            payload: error.response?.data?.message || 'Failed to associate location',
        });
        throw error;
    }
};

export const updateExperienceLocation = (experienceId: number, locationId: number, data: any) => async (dispatch: any) => {
    dispatch({ type: types.UPDATE_EXPERIENCE_LOCATION });
    try {
        const response = await updateExperienceLocationApi(experienceId, locationId, data);
        dispatch({
            type: types.UPDATE_EXPERIENCE_LOCATION_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.UPDATE_EXPERIENCE_LOCATION_FAILURE,
            payload: error.response?.data?.message || 'Failed to update experience location',
        });
        throw error;
    }
};

export const disassociateLocation = (experienceId: number, locationId: number) => async (dispatch: any) => {
    dispatch({ type: types.DISASSOCIATE_LOCATION });
    try {
        const response = await disassociateLocationApi(experienceId, locationId);
        dispatch({
            type: types.DISASSOCIATE_LOCATION_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.DISASSOCIATE_LOCATION_FAILURE,
            payload: error.response?.data?.message || 'Failed to disassociate location',
        });
        throw error;
    }
};

export const toggleExperienceLocation = (experienceId: number, locationId: number, mapperId: number) => async (dispatch: any) => {
    dispatch({ type: types.TOGGLE_EXPERIENCE_LOCATION });
    try {
        const response = await toggleExperienceLocationApi(locationId, mapperId);
        dispatch({
            type: types.TOGGLE_EXPERIENCE_LOCATION_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.TOGGLE_EXPERIENCE_LOCATION_FAILURE,
            payload: error.response?.data?.message || 'Failed to toggle location status',
        });
        throw error;
    }
};

export const associateLocationTimeSlot = (experienceId: number, locationId: number, timeSlotId: number, data: any) => async (dispatch: any) => {
    dispatch({ type: types.ASSOCIATE_LOCATION_TIMESLOT });
    try {
        const response = await associateLocationTimeSlotApi(experienceId, locationId, timeSlotId, data);
        dispatch({
            type: types.ASSOCIATE_LOCATION_TIMESLOT_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.ASSOCIATE_LOCATION_TIMESLOT_FAILURE,
            payload: error.response?.data?.message || 'Failed to associate time slot',
        });
        throw error;
    }
};

export const updateLocationTimeSlot = (experienceId: number, locationId: number, timeSlotId: number, data: any) => async (dispatch: any) => {
    dispatch({ type: types.UPDATE_LOCATION_TIMESLOT });
    try {
        const response = await updateLocationTimeSlotApi(experienceId, locationId, timeSlotId, data);
        dispatch({
            type: types.UPDATE_LOCATION_TIMESLOT_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.UPDATE_LOCATION_TIMESLOT_FAILURE,
            payload: error.response?.data?.message || 'Failed to update time slot',
        });
        throw error;
    }
};

export const bulkAttachLocationTimeSlots = (experienceId: number, locationId: number, data: any) => {
    return async (dispatch: any) => {
        dispatch({ type: types.BULK_ATTACH_LOCATION_TIMESLOTS });
        try {
            const response = await bulkAttachLocationTimeSlotsApi(experienceId, locationId, data);
            dispatch({ type: types.BULK_ATTACH_LOCATION_TIMESLOTS_SUCCESS, payload: response.data });
            dispatch(getExperienceById(experienceId));
        } catch (error: any) {
            dispatch({ type: types.BULK_ATTACH_LOCATION_TIMESLOTS_FAILURE, payload: error.response?.data?.message || 'Failed to bulk attach location time slots' });
        }
    };
};

export const disassociateLocationTimeSlot = (experienceId: number, locationId: number, timeSlotId: number) => async (dispatch: any) => {
    dispatch({ type: types.DISASSOCIATE_LOCATION_TIMESLOT });
    try {
        const response = await disassociateLocationTimeSlotApi(experienceId, locationId, timeSlotId);
        dispatch({
            type: types.DISASSOCIATE_LOCATION_TIMESLOT_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.DISASSOCIATE_LOCATION_TIMESLOT_FAILURE,
            payload: error.response?.data?.message || 'Failed to disassociate time slot',
        });
        throw error;
    }
};

export const toggleLocationTimeSlot = (experienceId: number, locationId: number, mapperId: number) => async (dispatch: any) => {
    dispatch({ type: types.TOGGLE_LOCATION_TIMESLOT });
    try {
        const response = await toggleLocationTimeSlotApi(experienceId, locationId, mapperId);
        dispatch({
            type: types.TOGGLE_LOCATION_TIMESLOT_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.TOGGLE_LOCATION_TIMESLOT_FAILURE,
            payload: error.response?.data?.message || 'Failed to toggle time slot status',
        });
        throw error;
    }
};

/** GET /admin/experiences/{experienceId}/addons — add-ons attached to one experience, with pricing overrides. */
export const getExperienceAddons = (experienceId: number) => async (dispatch: any) => {
    dispatch({ type: types.GET_EXPERIENCE_ADDONS });
    try {
        const response = await fetchExperienceAddonsApi(experienceId);
        const payload = response.data?.response ?? response.data;
        dispatch({ type: types.GET_EXPERIENCE_ADDONS_SUCCESS, payload });
        return payload;
    } catch (error: any) {
        dispatch({
            type: types.GET_EXPERIENCE_ADDONS_FAILURE,
            payload: error.response?.data?.message || 'Failed to fetch experience add-ons',
        });
        throw error;
    }
};

export const toggleAddon = (experienceId: number, addonId: number, isAssociate: boolean, data?: any) => async (dispatch: any) => {
    dispatch({ type: types.TOGGLE_ADDON });
    try {
        let response;
        if (isAssociate) {
            response = await associateAddonApi(experienceId, addonId, data);
        } else {
            response = await disassociateAddonApi(experienceId, addonId);
        }
        dispatch({
            type: types.TOGGLE_ADDON_SUCCESS,
            payload: response.data,
        });
        await dispatch(getExperienceAddons(experienceId));
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.TOGGLE_ADDON_FAILURE,
            payload: error.response?.data?.message || 'Failed to toggle addon',
        });
        throw error;
    }
};

export const toggleExperienceActive = (id: number) => async (dispatch: any) => {
    dispatch({ type: types.TOGGLE_EXPERIENCE_ACTIVE });
    try {
        const response = await toggleExperienceActiveApi(id);
        dispatch({
            type: types.TOGGLE_EXPERIENCE_ACTIVE_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceData(true));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.TOGGLE_EXPERIENCE_ACTIVE_FAILURE,
            payload: error.response?.data?.message || 'Failed to toggle experience status',
        });
        throw error;
    }
};

export const toggleExperienceFeatured = (id: number) => async (dispatch: any) => {
    dispatch({ type: types.TOGGLE_EXPERIENCE_FEATURED });
    try {
        const response = await toggleExperienceFeaturedApi(id);
        dispatch({
            type: types.TOGGLE_EXPERIENCE_FEATURED_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceData(true));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.TOGGLE_EXPERIENCE_FEATURED_FAILURE,
            payload: error.response?.data?.message || 'Failed to toggle featured status',
        });
        throw error;
    }
};

export const resetStatus = () => ({
    type: types.RESET_STATUS
});

export const bulkAttachMedia = (experienceId: number, data: { items: any[] }) => async (dispatch: any) => {
    dispatch({ type: types.BULK_ATTACH_MEDIA });
    try {
        const response = await bulkAttachExperienceMediaApi(experienceId, data);
        dispatch({
            type: types.BULK_ATTACH_MEDIA_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.BULK_ATTACH_MEDIA_FAILURE,
            payload: error.response?.data?.message || 'Failed to bulk attach media',
        });
        throw error;
    }
};

export const disassociateMedia = (experienceId: number, mediaId: number) => async (dispatch: any) => {
    dispatch({ type: types.DISASSOCIATE_MEDIA });
    try {
        const response = await disassociateExperienceMediaApi(experienceId, mediaId);
        dispatch({
            type: types.DISASSOCIATE_MEDIA_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.DISASSOCIATE_MEDIA_FAILURE,
            payload: error.response?.data?.message || 'Failed to disassociate media',
        });
        throw error;
    }
};

export const getExperienceMedia = (experienceId: number) => async (dispatch: any) => {
    // `meta.experienceId` lets the reducer scope the media list to one experience and
    // discard responses that arrive after the user has already switched to another one.
    dispatch({ type: types.GET_EXPERIENCE_MEDIA, meta: { experienceId } });
    try {
        const response = await fetchExperienceMediaApi(experienceId);
        const items = response.data.response || response.data;
        dispatch({
            type: types.GET_EXPERIENCE_MEDIA_SUCCESS,
            payload: items,
            meta: { experienceId },
        });
        return items;
    } catch (error: any) {
        dispatch({
            type: types.GET_EXPERIENCE_MEDIA_FAILURE,
            payload: error.response?.data?.message || 'Failed to fetch experience media',
            meta: { experienceId },
        });
        throw error;
    }
};

export const attachMedia = (experienceId: number, mediaId: number, data: any) => async (dispatch: any) => {
    dispatch({ type: types.ATTACH_MEDIA });
    try {
        const response = await attachExperienceMediaApi(experienceId, mediaId, data);
        dispatch({
            type: types.ATTACH_MEDIA_SUCCESS,
            payload: response.data,
        });
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.ATTACH_MEDIA_FAILURE,
            payload: error.response?.data?.message || 'Failed to attach media',
        });
        throw error;
    }
};

export const updateMediaAttachment = (experienceId: number, mediaId: number, data: any) => async (dispatch: any) => {
    dispatch({ type: types.UPDATE_MEDIA_ATTACHMENT });
    try {
        const response = await updateExperienceMediaApi(experienceId, mediaId, data);
        dispatch({
            type: types.UPDATE_MEDIA_ATTACHMENT_SUCCESS,
            payload: response.data,
        });
        await dispatch(getExperienceMedia(experienceId));
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.UPDATE_MEDIA_ATTACHMENT_FAILURE,
            payload: error.response?.data?.message || 'Failed to update media attachment',
        });
        throw error;
    }
};

export const toggleMediaActive = (experienceId: number, mapperId: number) => async (dispatch: any) => {
    dispatch({ type: types.TOGGLE_MEDIA_ACTIVE });
    try {
        const response = await toggleExperienceMediaActiveApi(experienceId, mapperId);
        dispatch({
            type: types.TOGGLE_MEDIA_ACTIVE_SUCCESS,
            payload: response.data,
        });
        await dispatch(getExperienceMedia(experienceId));
        dispatch(getExperienceById(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.TOGGLE_MEDIA_ACTIVE_FAILURE,
            payload: error.response?.data?.message || 'Failed to toggle media status',
        });
        throw error;
    }
};

/**
 * Mark one attached image as the experience's primary (cover) image.
 * Uses PUT /admin/experiences/{experienceId}/media/{mediaId}; the backend demotes
 * the previous primary itself. A cover must be visible, so it is also activated.
 */
export const setPrimaryMedia = (experienceId: number, mediaId: number, current?: any) => async (dispatch: any) => {
    dispatch({ type: types.SET_PRIMARY_MEDIA });
    try {
        const response = await updateExperienceMediaApi(experienceId, mediaId, {
            isPrimary: true,
            isActive: true,
            displayOrder: current?.displayOrder ?? undefined,
            altText: current?.altText ?? undefined,
        });
        const payload = response.data?.response || response.data;
        dispatch({ type: types.SET_PRIMARY_MEDIA_SUCCESS, payload });
        await dispatch(getExperienceMedia(experienceId));
        dispatch(getExperienceById(experienceId));
        return payload;
    } catch (error: any) {
        dispatch({
            type: types.SET_PRIMARY_MEDIA_FAILURE,
            payload: error.response?.data?.message || 'Failed to set primary image',
        });
        throw error;
    }
};

/**
 * Upload a new file and attach it to the experience in one call.
 * Callers uploading several files should pass `refresh: false` for all but the last one
 * and refresh once at the end, to avoid a refetch per file.
 */
export const uploadExperienceMedia = (
    experienceId: number,
    file: File,
    attach: { displayOrder?: number; isPrimary?: boolean; altText?: string; isActive?: boolean } = {},
    metadata: Record<string, any> = {},
    refresh: boolean = true
) => async (dispatch: any) => {
    dispatch({ type: types.UPLOAD_EXPERIENCE_MEDIA });
    try {
        const response = await uploadExperienceMediaApi(experienceId, file, attach, metadata);
        const payload = response.data?.response ?? response.data;
        dispatch({ type: types.UPLOAD_EXPERIENCE_MEDIA_SUCCESS, payload });
        if (refresh) {
            await dispatch(getExperienceMedia(experienceId));
            dispatch(getExperienceById(experienceId));
        }
        return payload;
    } catch (error: any) {
        dispatch({
            type: types.UPLOAD_EXPERIENCE_MEDIA_FAILURE,
            payload: error.response?.data?.message || 'Failed to upload image',
        });
        throw error;
    }
};

export const getPrimaryMedia = (experienceId: number) => async (dispatch: any) => {
    dispatch({ type: types.GET_PRIMARY_MEDIA });
    try {
        const response = await fetchExperiencePrimaryMediaApi(experienceId);
        dispatch({
            type: types.GET_PRIMARY_MEDIA_SUCCESS,
            payload: response.data.response || response.data,
        });
        return response.data.response || response.data;
    } catch (error: any) {
        dispatch({
            type: types.GET_PRIMARY_MEDIA_FAILURE,
            payload: error.response?.data?.message || 'Failed to fetch primary media',
        });
        throw error;
    }
};

// Pincode whitelists are per experience-location mapping and only shown inside that
// location's card, so the thunks hand the list back to the caller instead of storing it.

export const getExperienceLocationPincodes = (mapperId: number) => async (dispatch: any) => {
    dispatch({ type: types.GET_EXPERIENCE_LOCATION_PINCODES });
    try {
        const response = await fetchExperienceLocationPincodesApi(mapperId);
        const pincodes = response.data.response || [];
        dispatch({ type: types.GET_EXPERIENCE_LOCATION_PINCODES_SUCCESS, payload: { mapperId, pincodes } });
        return pincodes;
    } catch (error: any) {
        dispatch({
            type: types.GET_EXPERIENCE_LOCATION_PINCODES_FAILURE,
            payload: error.response?.data?.message || 'Failed to fetch pincode restrictions',
        });
        throw error;
    }
};

export const replaceExperienceLocationPincodes = (mapperId: number, pincodeIds: number[], mode?: PincodeRestrictionMode) => async (dispatch: any) => {
    dispatch({ type: types.REPLACE_EXPERIENCE_LOCATION_PINCODES });
    try {
        const response = await replaceExperienceLocationPincodesApi(mapperId, pincodeIds, mode);
        const pincodes = response.data.response || [];
        dispatch({ type: types.REPLACE_EXPERIENCE_LOCATION_PINCODES_SUCCESS, payload: { mapperId, pincodes } });
        return pincodes;
    } catch (error: any) {
        dispatch({
            type: types.REPLACE_EXPERIENCE_LOCATION_PINCODES_FAILURE,
            payload: error.response?.data?.message || 'Failed to update pincode restrictions',
        });
        throw error;
    }
};

export const removeExperienceLocationPincode = (mapperId: number, pincodeId: number) => async (dispatch: any) => {
    dispatch({ type: types.REMOVE_EXPERIENCE_LOCATION_PINCODE });
    try {
        const response = await removeExperienceLocationPincodeApi(mapperId, pincodeId);
        dispatch({ type: types.REMOVE_EXPERIENCE_LOCATION_PINCODE_SUCCESS, payload: { mapperId, pincodeId } });
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.REMOVE_EXPERIENCE_LOCATION_PINCODE_FAILURE,
            payload: error.response?.data?.message || 'Failed to remove pincode restriction',
        });
        throw error;
    }
};

export const getExperiencePromotions = (experienceId: number) => async (dispatch: any) => {
    dispatch({ type: types.GET_EXPERIENCE_PROMOTIONS });
    try {
        const response = await fetchExperiencePromotionsApi(experienceId);
        const payload = response.data?.response ?? response.data;
        dispatch({ type: types.GET_EXPERIENCE_PROMOTIONS_SUCCESS, payload });
        return payload;
    } catch (error: any) {
        dispatch({
            type: types.GET_EXPERIENCE_PROMOTIONS_FAILURE,
            payload: error.response?.data?.message || 'Failed to fetch experience promotions',
        });
        throw error;
    }
};

export const togglePromotion = (experienceId: number, couponId: number, isAssociate: boolean) => async (dispatch: any) => {
    dispatch({ type: types.TOGGLE_PROMOTION });
    try {
        let response;
        if (isAssociate) {
            response = await attachExperiencePromotionApi(experienceId, couponId);
        } else {
            response = await detachExperiencePromotionApi(experienceId, couponId);
        }
        dispatch({
            type: types.TOGGLE_PROMOTION_SUCCESS,
            payload: response.data,
        });
        await dispatch(getExperiencePromotions(experienceId));
        return response.data;
    } catch (error: any) {
        dispatch({
            type: types.TOGGLE_PROMOTION_FAILURE,
            payload: error.response?.data?.message || 'Failed to toggle promotion',
        });
        throw error;
    }
};

// ── Sub-category filter / slug lookup ───────────────────────────────────────
// Both return the data to the caller instead of replacing `state.experience.data`, so the full
// list (used for reorder, stats and refresh after mutations) stays intact.

/** Experiences of one sub-category. A 404 from the backend ("none found") becomes an empty list. */
export const getExperiencesBySubCategory = (subCategoryId: number) => async (dispatch: any) => {
    dispatch({ type: types.GET_EXPERIENCES_BY_SUBCATEGORY });
    try {
        const response = await fetchExperiencesBySubCategoryApi(subCategoryId);
        const body = response.data?.response ?? response.data;
        const list = response.status === 404 ? [] : (Array.isArray(body) ? body : []);
        dispatch({ type: types.GET_EXPERIENCES_BY_SUBCATEGORY_SUCCESS, payload: { subCategoryId, count: list.length } });
        return list;
    } catch (error: any) {
        dispatch({
            type: types.GET_EXPERIENCES_BY_SUBCATEGORY_FAILURE,
            payload: error.response?.data?.message || 'Failed to fetch experiences for this sub-category',
        });
        throw error;
    }
};

/** Experience with the given slug, or `null` when no experience uses it (backend 404). */
export const getExperienceBySlug = (slug: string) => async (dispatch: any) => {
    dispatch({ type: types.GET_EXPERIENCE_BY_SLUG });
    try {
        const response = await fetchExperienceBySlugApi(slug);
        const experience = response.status === 404 ? null : (response.data?.response ?? null);
        dispatch({ type: types.GET_EXPERIENCE_BY_SLUG_SUCCESS, payload: experience });
        return experience;
    } catch (error: any) {
        dispatch({
            type: types.GET_EXPERIENCE_BY_SLUG_FAILURE,
            payload: error.response?.data?.message || 'Failed to look up slug',
        });
        throw error;
    }
};

// ── Add-on bulk attach ──────────────────────────────────────────────────────

export interface BulkAttachAddonsResult {
    attached: any[];
    skipped: { addonId?: number; reason?: string; message?: string }[];
}

/** Normalises the `{ attached, skipped }` result defensively (either list may be missing). */
const toBulkAttachResult = (body: any): BulkAttachAddonsResult => {
    const data = body && typeof body === 'object' && 'response' in body ? body.response : body;
    return {
        attached: Array.isArray(data?.attached) ? data.attached : [],
        skipped: Array.isArray(data?.skipped) ? data.skipped : [],
    };
};

export const bulkAttachAddons = (experienceId: number, items: BulkAttachAddonItem[]) => async (dispatch: any) => {
    dispatch({ type: types.BULK_ATTACH_ADDONS });
    try {
        const response = await bulkAttachAddonsApi(experienceId, items);
        const result = toBulkAttachResult(response.data);
        dispatch({ type: types.BULK_ATTACH_ADDONS_SUCCESS, payload: result });
        await dispatch(getExperienceAddons(experienceId)).catch(() => { /* list error handled by its own thunk */ });
        dispatch(getExperienceById(experienceId)).catch(() => { /* detail refresh is best-effort */ });
        return result;
    } catch (error: any) {
        dispatch({
            type: types.BULK_ATTACH_ADDONS_FAILURE,
            payload: error.response?.data?.message || 'Failed to attach add-ons',
        });
        throw error;
    }
};
