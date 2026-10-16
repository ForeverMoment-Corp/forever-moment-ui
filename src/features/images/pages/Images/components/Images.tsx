import { useState, useEffect, useCallback } from 'react';
import { Modal } from '@/components/common/Modal';
import { DeleteModal } from '@/components/common/DeleteModal';
import { ImageUploadModal } from './ImageUploadModal';
import { ImageViewManager } from './ImageViewManager';
import * as types from '@/features/images/store/action-types';
import toast from 'react-hot-toast';
import '../../css/styles.scss';

interface ImagesProps {
    data: any[];
    currentMetadata: any;
    currentPreviewUrl: any;
    fetchedImageUrl: string | null;
    loading: boolean;
    error: string | null;
    status: string;
    getImages: () => void;
    uploadImage: (files: File[], metadata: any) => Promise<any>;
    deleteImage: (id: string) => Promise<any>;
    downloadImage: (id: string, fileName?: string, sourceUrl?: string) => void;
    getImageMetadata: (id: string) => void;
    fetchImageByStorageName: (storageFileName: string) => Promise<string | undefined>;
    resetStatus: () => void;
    batchDeleteImages: (ids: Array<string | number>) => Promise<any>;
    batchDownloadImages: (ids: Array<string | number>) => Promise<any>;
}

const Images = ({
    data,
    currentMetadata,
    currentPreviewUrl,
    fetchedImageUrl,
    loading,
    error,
    status,
    getImages,
    uploadImage,
    deleteImage,
    downloadImage,
    getImageMetadata,
    fetchImageByStorageName,
    resetStatus,
    batchDeleteImages,
    batchDownloadImages,
}: ImagesProps) => {
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [selectedImage, setSelectedImage] = useState<any>(null);
    // Multi-select (ids as strings so number/string ids compare consistently).
    const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
    const [isBatchDeleteOpen, setIsBatchDeleteOpen] = useState(false);
    const [batchAction, setBatchAction] = useState<'delete' | 'download' | null>(null);

    // Drop selections for images that no longer exist after a refresh.
    useEffect(() => {
        const present = new Set((data || []).map((img: any) => String(img.id)));
        setCheckedIds((prev) => {
            const next = new Set([...prev].filter((id) => present.has(id)));
            return next.size === prev.size ? prev : next;
        });
    }, [data]);

    const toggleChecked = useCallback((id: string | number) => {
        setCheckedIds((prev) => {
            const next = new Set(prev);
            const key = String(id);
            if (next.has(key)) next.delete(key); else next.add(key);
            return next;
        });
    }, []);

    const selectAll = useCallback(() => {
        setCheckedIds(new Set((data || []).map((img: any) => String(img.id))));
    }, [data]);

    const clearChecked = useCallback(() => setCheckedIds(new Set()), []);

    const handleBatchDownload = async () => {
        if (checkedIds.size === 0) return;
        setBatchAction('download');
        try {
            await batchDownloadImages([...checkedIds]);
        } catch {
            /* toasted in the thunk / interceptor */
        } finally {
            setBatchAction(null);
        }
    };

    const handleConfirmBatchDelete = async () => {
        const ids = [...checkedIds];
        if (ids.length === 0) return;
        setBatchAction('delete');
        try {
            await batchDeleteImages(ids);
            if (selectedImage && ids.includes(String(selectedImage.id))) setSelectedImage(null);
            setCheckedIds(new Set());
            setIsBatchDeleteOpen(false);
        } catch {
            /* toasted in the thunk / interceptor; keep the selection so the user can retry */
        } finally {
            setBatchAction(null);
        }
    };

    useEffect(() => {
        getImages();
    }, [getImages]);

    useEffect(() => {
        if (status === types.UPLOAD_IMAGE_SUCCESS) {
            setIsUploadModalOpen(false);
            resetStatus();
        } else if (status === types.DELETE_IMAGE_SUCCESS) {
            setIsDeleteModalOpen(false);
            setDeleteId(null);
            if (selectedImage?.id === deleteId) {
                setSelectedImage(null);
            }
            resetStatus();
        }
    }, [status, resetStatus, deleteId, selectedImage]);

    useEffect(() => {
        if (error) {
            toast.error(error);
            resetStatus();
        }
    }, [error, resetStatus]);

    const handleUpload = async (files: File[], metadata: any) => {
        try {
            await uploadImage(files, metadata);
        } catch (e) {
            console.error("Upload failed", e);
        }
    };

    const handleDeleteClick = (id: string) => {
        setDeleteId(id);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (deleteId) {
            await deleteImage(deleteId);
        }
    };

    return (
        <div className="images-page-container w-full h-full flex flex-col">
            <ImageViewManager
                images={data || []}
                handleOpenUploadModal={() => setIsUploadModalOpen(true)}
                handleDeleteClick={handleDeleteClick}
                selectedImage={selectedImage}
                setSelectedImage={setSelectedImage}
                loading={loading}
                downloadImage={downloadImage}
                getImageMetadata={getImageMetadata}
                fetchImageByStorageName={fetchImageByStorageName}
                currentMetadata={currentMetadata}
                currentPreviewUrl={currentPreviewUrl}
                fetchedImageUrl={fetchedImageUrl}
                checkedIds={checkedIds}
                onToggleChecked={toggleChecked}
                onSelectAll={selectAll}
                onClearChecked={clearChecked}
                onBatchDelete={() => setIsBatchDeleteOpen(true)}
                onBatchDownload={handleBatchDownload}
                batchAction={batchAction}
            />

            <Modal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                title="Upload New Image"
                className="max-w-xl"
            >
                <ImageUploadModal
                    onUpload={handleUpload}
                    onCancel={() => setIsUploadModalOpen(false)}
                    isLoading={loading && status === types.UPLOAD_IMAGE}
                />
            </Modal>

            <DeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                itemType="Image"
                title="Delete Image"
                description="This will permanently delete this image from the server. Are you sure?"
            />

            <DeleteModal
                isOpen={isBatchDeleteOpen}
                onClose={() => setIsBatchDeleteOpen(false)}
                onConfirm={handleConfirmBatchDelete}
                itemType="Images"
                title={`Delete ${checkedIds.size} Image${checkedIds.size === 1 ? '' : 's'}`}
                description={`This will permanently delete ${checkedIds.size} selected image${checkedIds.size === 1 ? '' : 's'} from the server. Are you sure?`}
            />
        </div>
    );
};

export default Images;
