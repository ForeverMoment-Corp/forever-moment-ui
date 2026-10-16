import { ImageSplitView } from './ImageSplitView';

export const ImageViewManager = ({
    images,
    handleOpenUploadModal,
    handleDeleteClick,
    selectedImage,
    setSelectedImage,
    loading,
    getImageMetadata,
    downloadImage,
    fetchImageByStorageName,
    currentMetadata,
    currentPreviewUrl,
    fetchedImageUrl,
    checkedIds,
    onToggleChecked,
    onSelectAll,
    onClearChecked,
    onBatchDelete,
    onBatchDownload,
    batchAction,
}: any) => {
    const handleSelectImage = (img: any) => {
        setSelectedImage(img);
        if (!img) return;

        // When the API already provides direct media URLs the <img> tag loads them
        // itself - no need to fetch a blob through the admin endpoint.
        const hasDirectUrl = Boolean(img.mediaUrl || img.url || img.originalUrl);
        if (hasDirectUrl) return;

        if (img.storageFileName && fetchImageByStorageName) {
            fetchImageByStorageName(img.storageFileName);
        } else {
            downloadImage(img.id);
        }
    };

    const activePreviewUrl = fetchedImageUrl || currentPreviewUrl;

    return (
        <ImageSplitView
            images={images}
            onUploadClick={handleOpenUploadModal}
            onDeleteClick={handleDeleteClick}
            selectedImage={selectedImage}
            onSelectImage={handleSelectImage}
            onDownloadClick={downloadImage}
            currentMetadata={currentMetadata}
            currentPreviewUrl={activePreviewUrl}
            loading={loading}
            checkedIds={checkedIds}
            onToggleChecked={onToggleChecked}
            onSelectAll={onSelectAll}
            onClearChecked={onClearChecked}
            onBatchDelete={onBatchDelete}
            onBatchDownload={onBatchDownload}
            batchAction={batchAction}
        />
    );
};
