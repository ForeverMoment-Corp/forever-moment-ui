import * as types from './action-types';
import {
    fetchImagesApi, uploadImageApi, deleteImageApi, fetchImageMetadataApi, fetchImageByStorageNameApi, downloadMediaAssetApi,
    downloadImageFileApi, batchDeleteImagesApi, batchDownloadImagesApi,
} from './api';
import { saveBlob, fileNameFromDisposition } from '@/utils/serviceApi';

import toast from 'react-hot-toast';

/** Statuses the shared HTTP interceptor already reports with a global toast. */
const isGloballyToasted = (status?: number) =>
    status === 404 || status === 405 || status === 409 || status === 413 || status === 415 || (status != null && status >= 500);

/** Backend `msg` from an error whose body may be a Blob (requests made with responseType 'blob'). */
const errorMessageFrom = async (error: any, fallback: string) => {
    const data = error?.response?.data;
    if (data instanceof Blob) {
        try {
            const parsed = JSON.parse(await data.text());
            return parsed?.msg || parsed?.message || fallback;
        } catch {
            return fallback;
        }
    }
    return data?.msg || data?.message || fallback;
};

const toastUnlessGlobal = async (error: any, fallback: string) => {
    const message = await errorMessageFrom(error, fallback);
    if (!isGloballyToasted(error?.response?.status)) toast.error(message);
    return message;
};

export const getImages = () => async (dispatch: any) => {
    dispatch({ type: types.GET_IMAGE_DATA });
    try {
        const response = await fetchImagesApi();
        dispatch({
            type: types.GET_IMAGE_DATA_SUCCESS,
            payload: response.data.response || response.data,
        });
        return response.data;
    } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to fetch images';
        dispatch({
            type: types.GET_IMAGE_DATA_FAILURE,
            payload: message,
        });
        toast.error(message);
    }
};

export const uploadImage = (files: File[], metadata: any = {}) => async (dispatch: any) => {
    dispatch({ type: types.UPLOAD_IMAGE });
    try {
        const response = await uploadImageApi(files, metadata);
        dispatch({
            type: types.UPLOAD_IMAGE_SUCCESS,
            payload: response.data,
        });
        const uploadedCount = response?.data?.response?.length || files.length;
        toast.success(response.data.msg || `${uploadedCount} image${uploadedCount > 1 ? 's' : ''} uploaded successfully`);
        dispatch(getImages());
        return response.data;
    } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to upload image';
        dispatch({
            type: types.UPLOAD_IMAGE_FAILURE,
            payload: message,
        });
        toast.error(message);
        throw error;
    }
};

export const deleteImage = (id: string) => async (dispatch: any) => {
    dispatch({ type: types.DELETE_IMAGE });
    try {
        await deleteImageApi(id);
        dispatch({ type: types.DELETE_IMAGE_SUCCESS });
        dispatch(getImages());
        toast.success('Image deleted successfully');
    } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to delete image';
        dispatch({ type: types.DELETE_IMAGE_FAILURE, payload: message });
        toast.error(message);
    }
};

/**
 * Two uses:
 *  - with `fileName`: save the original file via GET /admin/images/{id}/download (keeps `fileName`);
 *  - without: load a preview blob into `currentPreviewUrl` (public `sourceUrl` first, else the
 *    same /download endpoint — GET /admin/images/{id} returns the JSON record, not the file).
 */
export const downloadImage = (id: string, fileName?: string, sourceUrl?: string) => async (dispatch: any) => {
    if (fileName) {
        dispatch({ type: types.DOWNLOAD_IMAGE_FILE });
        try {
            const response = await downloadImageFileApi(id);
            const blob = response.data instanceof Blob
                ? response.data
                : new Blob([response.data], { type: response.headers['content-type'] });
            const name = fileName || fileNameFromDisposition(response.headers['content-disposition']) || `image-${id}`;
            saveBlob(blob, name);
            dispatch({ type: types.DOWNLOAD_IMAGE_FILE_SUCCESS, payload: id });
        } catch (error: any) {
            const message = await toastUnlessGlobal(error, 'Failed to download image');
            dispatch({ type: types.DOWNLOAD_IMAGE_FILE_FAILURE, payload: message });
        }
        return;
    }

    dispatch({ type: types.DOWNLOAD_IMAGE });
    try {
        let blob: Blob;
        if (sourceUrl) {
            // Prefer the public media URL (originalUrl) returned by the API
            blob = await downloadMediaAssetApi(sourceUrl);
        } else {
            const response = await downloadImageFileApi(id);
            blob = new Blob([response.data], { type: response.headers['content-type'] });
        }
        const imageUrl = URL.createObjectURL(blob);

        dispatch({
            type: types.DOWNLOAD_IMAGE_SUCCESS,
            payload: imageUrl
        });
    } catch (error: any) {
        dispatch({ type: types.DOWNLOAD_IMAGE_FAILURE, payload: error.message });
        toast.error('Failed to load image preview');
    }
};

/** DELETE /admin/images/batch. Rethrows so the caller can keep the selection on failure. */
export const batchDeleteImages = (ids: Array<string | number>) => async (dispatch: any) => {
    dispatch({ type: types.BATCH_DELETE_IMAGES });
    try {
        const response = await batchDeleteImagesApi(ids);
        dispatch({ type: types.BATCH_DELETE_IMAGES_SUCCESS, payload: ids });
        toast.success(`${ids.length} image${ids.length === 1 ? '' : 's'} deleted`);
        dispatch(getImages());
        return response.data;
    } catch (error: any) {
        const message = await toastUnlessGlobal(error, 'Failed to delete images');
        dispatch({ type: types.BATCH_DELETE_IMAGES_FAILURE, payload: message });
        throw error;
    }
};

/** POST /admin/images/batch/download — saves the ZIP (missing files appear as error_id_<id>.txt inside). */
export const batchDownloadImages = (ids: Array<string | number>) => async (dispatch: any) => {
    dispatch({ type: types.BATCH_DOWNLOAD_IMAGES });
    try {
        const response = await batchDownloadImagesApi(ids);
        const blob = response.data instanceof Blob
            ? response.data
            : new Blob([response.data], { type: response.headers['content-type'] || 'application/zip' });
        const date = new Date().toISOString().slice(0, 10);
        const name = fileNameFromDisposition(response.headers['content-disposition']) || `media-${date}.zip`;
        saveBlob(blob, name);
        dispatch({ type: types.BATCH_DOWNLOAD_IMAGES_SUCCESS, payload: ids });
        toast.success(`Downloading ${ids.length} image${ids.length === 1 ? '' : 's'} as ZIP`);
    } catch (error: any) {
        const message = await toastUnlessGlobal(error, 'Failed to download images');
        dispatch({ type: types.BATCH_DOWNLOAD_IMAGES_FAILURE, payload: message });
        throw error;
    }
};

export const getImageMetadata = (id: string) => async (dispatch: any) => {
    dispatch({ type: types.GET_IMAGE_METADATA });
    try {
        const response = await fetchImageMetadataApi(id);
        dispatch({ type: types.GET_IMAGE_METADATA_SUCCESS, payload: response.data?.response });
    } catch (error: any) {
        dispatch({ type: types.GET_IMAGE_METADATA_FAILURE, payload: error.message });
    }
};

export const fetchImageByStorageName = (storageFileName: string) => async (dispatch: any) => {
    dispatch({ type: types.FETCH_IMAGE_BY_STORAGE_NAME });
    try {
        const response = await fetchImageByStorageNameApi(storageFileName);
        const blob = new Blob([response.data], { type: response.headers['content-type'] });
        const url = URL.createObjectURL(blob);
        dispatch({ type: types.FETCH_IMAGE_BY_STORAGE_NAME_SUCCESS, payload: url });
        return url;
    } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to fetch image';
        dispatch({ type: types.FETCH_IMAGE_BY_STORAGE_NAME_FAILURE, payload: message });
        toast.error(message);
    }
};

export const resetStatus = () => ({ type: types.RESET_STATUS });
