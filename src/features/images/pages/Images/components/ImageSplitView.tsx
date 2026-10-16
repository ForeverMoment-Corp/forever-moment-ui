import { useCallback } from 'react';
import { Download, Trash2, Loader2, CheckSquare, X } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/utils/cn';
import { RowActions } from '@/components/common/RowActions';
import { ImageDetails } from './ImageDetails';
import { ImagePreview } from './ImagePreview';
import { getImageUrl, getImageByStorageNameUrl, getImageSources } from '@/features/images/store/api';
import { CrudSplitViewLayout } from '@/components/common/CrudSplitViewLayout';
import { TABS } from '@/config/constants';

interface ImageSplitViewProps {
    images: any[];
    onUploadClick: () => void;
    onDeleteClick: (id: string) => void;
    selectedImage: any;
    onSelectImage: (img: any) => void;
    onDownloadClick: (id: string, fileName?: string, sourceUrl?: string) => void;
    currentMetadata: any;
    currentPreviewUrl: any;
    loading: boolean;
    /** Multi-select state (string ids); the selection bar is shown above the table. */
    checkedIds?: Set<string>;
    onToggleChecked?: (id: string | number) => void;
    onSelectAll?: () => void;
    onClearChecked?: () => void;
    onBatchDelete?: () => void;
    onBatchDownload?: () => void;
    batchAction?: 'delete' | 'download' | null;
}

export const ImageSplitView = ({
    images,
    onUploadClick,
    onDeleteClick,
    selectedImage,
    onSelectImage,
    onDownloadClick,
    currentMetadata,
    currentPreviewUrl,
    loading,
    checkedIds,
    onToggleChecked,
    onSelectAll,
    onClearChecked,
    onBatchDelete,
    onBatchDownload,
    batchAction = null,
}: ImageSplitViewProps) => {
    const selectable = Boolean(checkedIds && onToggleChecked);
    const renderCheckbox = useCallback((img: any) => (
        <input
            type="checkbox"
            checked={Boolean(checkedIds?.has(String(img.id)))}
            onChange={() => onToggleChecked?.(img.id)}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Select ${img.fileName || 'image'}`}
            className="h-4 w-4 cursor-pointer accent-[var(--accent)]"
        />
    ), [checkedIds, onToggleChecked]);
    const formatSize = (bytes: number) => {
        if (!bytes) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };
    const getImageType = (img: any) => img.mimeType || img.contentType || '';
    const getImageSize = (img: any) => img.fileSizeBytes || img.size || 0;
    const getThumbnailSrc = (img: any) => {
        if (!img) return '';
        // thumbnailUrl -> mediaUrl -> url (resolved against the API origin, not re-prefixed)
        const { thumbnail } = getImageSources(img);
        if (thumbnail) return thumbnail;
        // Legacy fallbacks for records without direct media URLs
        if (img.storageFileName) return getImageByStorageNameUrl(img.storageFileName);
        if (img.id) return getImageUrl(String(img.id));
        return '';
    };
    const handleDownload = (img: any) => onDownloadClick(img.id, img.fileName, img.originalUrl);

    const columns = [
        ...(selectable ? [{
            header: '',
            preventRowClick: true,
            className: 'w-[44px] px-3 text-center',
            render: (img: any) => renderCheckbox(img),
        }] : []),
        {
            header: 'Preview',
            accessorKey: 'id',
            className: 'w-[10%] min-w-[80px] px-3 text-center',
            render: (img: any) => (
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 flex items-center justify-center shrink-0 shadow-sm">
                    <img
                        src={getThumbnailSrc(img)}
                        alt={img.fileName}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://placehold.co/100x100?text=No+Img';
                        }}
                    />
                </div>
            )
        },
        {
            header: 'File Name',
            accessorKey: 'fileName',
            className: 'w-[30%] min-w-[200px] px-3 text-left font-semibold text-slate-900 dark:text-white',
            render: (img: any) => (
                <div className="flex items-center gap-2 min-w-0">
                    <span className="truncate">{img.fileName}</span>
                    {img.active === false && (
                        <span className="px-1.5 py-0.5 rounded bg-red-50 dark:bg-red-900/30 text-[10px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider border border-red-200 dark:border-red-800 shrink-0">
                            Inactive
                        </span>
                    )}
                </div>
            )
        },
        {
            header: 'Size',
            accessorKey: 'size',
            className: 'w-[15%] min-w-[100px] px-3 text-left text-slate-600 dark:text-slate-300',
            render: (img: any) => <span>{formatSize(getImageSize(img))}</span>
        },
        {
            header: 'Upload Date',
            accessorKey: 'uploadDate',
            className: 'w-[20%] min-w-[150px] px-3 text-left text-slate-600 dark:text-slate-300',
            render: (img: any) => (
                <span>{img.uploadDate ? format(new Date(img.uploadDate), 'MMM dd, yyyy') : '-'}</span>
            )
        },
        {
            header: 'Type',
            accessorKey: 'contentType',
            className: 'w-[10%] min-w-[100px] px-3 text-center',
            render: (img: any) => (
                <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-gray-800 text-[10px] font-bold text-slate-500 uppercase tracking-wider border border-slate-200 dark:border-gray-700">
                    {getImageType(img)?.split('/')[1] || 'IMG'}
                </span>
            )
        },
        {
            header: 'Actions',
            preventRowClick: true,
            className: 'w-[15%] min-w-[100px] px-3 text-right',
            render: (img: any) => (
                <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                        onClick={() => handleDownload(img)}
                        className="p-1.5 text-[var(--accent)] hover:bg-[var(--accent-light)] rounded transition-colors"
                        title="Download Image"
                    >
                        <Download size={16} />
                    </button>
                    <RowActions
                        onEdit={() => { }} // Not needed for images
                        onDelete={() => onDeleteClick(img.id)}
                    />
                </div>
            )
        }
    ];

    const renderListItem = useCallback((img: any, isSelected: boolean) => {
        return (
            <div
                className={cn(
                    "flex items-center gap-3 p-3 mb-1 cursor-pointer transition-all duration-200 rounded-lg group",
                    isSelected
                        ? "bg-[var(--accent-light)]"
                        : "hover:bg-slate-50 dark:hover:bg-gray-800/50 transparent"
                )}
            >
                <div className={cn(
                    "absolute left-2 w-1 h-8 rounded-r-md transition-all duration-300",
                    isSelected ? "bg-[var(--accent)] opacity-100" : "opacity-0"
                )} />
                {selectable && (
                    <div className="ml-1 shrink-0 flex items-center" onClick={(e) => e.stopPropagation()}>
                        {renderCheckbox(img)}
                    </div>
                )}
                <div className="w-11 h-11 rounded-lg bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 overflow-hidden shadow-sm shrink-0 ml-1">
                    <img
                        src={getThumbnailSrc(img)}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => (e.target as HTMLImageElement).src = 'https://placehold.co/100x100?text=ERR'}
                    />
                </div>
                <div className="flex-1 min-w-0">
                    <div className={cn(
                        "font-semibold text-[13px] truncate mb-0.5 transition-colors",
                        isSelected ? "text-[var(--accent)]" : "text-slate-900 dark:text-slate-100 group-hover:text-[var(--accent)]"
                    )}>
                        {img.fileName}
                        {img.active === false && (
                            <span className="ml-2 px-1.5 py-0.5 rounded bg-red-50 dark:bg-red-900/30 text-[9px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider border border-red-200 dark:border-red-800">
                                Inactive
                            </span>
                        )}
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-2">
                        <span>{formatSize(getImageSize(img))}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                        <span className="uppercase">{getImageType(img)?.split('/')[1] || 'IMG'}</span>
                    </div>
                </div>
                <button
                    onClick={(e) => { e.stopPropagation(); onDownloadClick(img.id, img.fileName, img.originalUrl); }}
                    className="p-1.5 text-slate-400 hover:text-[var(--accent)] hover:bg-[var(--accent-light)] rounded-md transition-all opacity-0 group-hover:opacity-100"
                    title="Quick Download"
                >
                    <Download size={14} />
                </button>
            </div>
        );
    }, [onDownloadClick, selectable, renderCheckbox]);

    const renderDetailsPanel = useCallback((image: any, activeTab: string, _dirtyState: any) => {
        if (activeTab === TABS.DETAILS.id) {
            return (
                <div className="flex flex-col h-full">
                    <div className="flex-1 overflow-y-auto">
                        <ImageDetails
                            image={image}
                            metadata={currentMetadata}
                            previewUrl={currentPreviewUrl}
                            onDownload={onDownloadClick}
                        />
                    </div>
                </div>
            );
        }
        return null;
    }, [currentMetadata, currentPreviewUrl, onDownloadClick]);

    const total = (images || []).length;
    const checkedCount = checkedIds?.size || 0;
    const allChecked = total > 0 && checkedCount === total;
    const busy = batchAction != null;
    const toolbarBtn = 'flex items-center justify-center gap-1.5 text-[13px] font-medium px-3 py-1.5 rounded-lg whitespace-nowrap transition-all border border-slate-200 bg-white text-slate-700 dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-light)] disabled:opacity-50 disabled:pointer-events-none';

    const renderSelectionBar = () => {
        if (!selectable || total === 0) return null;
        return (
            <div className={cn(
                'flex flex-wrap items-center gap-2 rounded-lg border px-3 py-1.5 text-[13px]',
                checkedCount > 0
                    ? 'border-[var(--accent)] bg-[var(--accent-light)]'
                    : 'border-slate-200 bg-white dark:border-gray-700 dark:bg-gray-900'
            )}>
                <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                    <CheckSquare size={14} className={checkedCount > 0 ? 'text-[var(--accent)]' : 'text-slate-400'} />
                    {checkedCount > 0 ? `${checkedCount} of ${total} selected` : 'Select images for bulk actions'}
                </span>
                <div className="flex flex-wrap items-center gap-2 ml-auto">
                    {!allChecked && (
                        <button type="button" className={toolbarBtn} onClick={onSelectAll} disabled={busy}>
                            Select all ({total})
                        </button>
                    )}
                    {checkedCount > 0 && (
                        <>
                            <button type="button" className={toolbarBtn} onClick={onClearChecked} disabled={busy}>
                                <X size={13} /> Clear
                            </button>
                            <button type="button" className={toolbarBtn} onClick={onBatchDownload} disabled={busy}>
                                {batchAction === 'download' ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
                                Download selected (.zip)
                            </button>
                            <button
                                type="button"
                                onClick={onBatchDelete}
                                disabled={busy}
                                className="flex items-center justify-center gap-1.5 text-[13px] font-medium px-3 py-1.5 rounded-lg whitespace-nowrap transition-all border border-red-200 bg-white text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:bg-gray-900 dark:text-red-400 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:pointer-events-none"
                            >
                                {batchAction === 'delete' ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                                Delete selected
                            </button>
                        </>
                    )}
                </div>
            </div>
        );
    };

    const customFilter = useCallback((img: any, activeFilters: Record<string, string[]>) => {
        let matchType = true;
        if (activeFilters.type && activeFilters.type.length > 0) {
            const ext = (getImageType(img)?.split('/')[1] || '').toLowerCase();
            // treat jpg and jpeg as the same filter value
            const normalized = ext === 'jpg' ? 'jpeg' : ext;
            matchType = activeFilters.type.includes(normalized);
        }
        let matchStatus = true;
        if (activeFilters.status && activeFilters.status.length > 0) {
            const status = img.active === false ? 'inactive' : 'active';
            matchStatus = activeFilters.status.includes(status);
        }
        return matchType && matchStatus;
    }, []);

    const customSearch = useCallback((img: any, search: string) => {
        return Boolean(img.fileName && img.fileName.toLowerCase().includes(search.toLowerCase()));
    }, []);

    return (
        <CrudSplitViewLayout
            data={images || []}
            loading={loading}
            resourceName="Image"
            selectedItem={selectedImage}
            onSelectItem={onSelectImage}
            columns={columns}
            keyExtractor={(item: any) => item.id}
            renderListItem={renderListItem}
            tabs={[{ id: TABS.DETAILS.id, label: TABS.DETAILS.label }]}
            renderDetailsPanel={renderDetailsPanel}
            filterConfig={[
                {
                    id: 'type',
                    name: 'File Type',
                    options: [
                        { id: '1', label: 'PNG', value: 'png' },
                        { id: '2', label: 'JPG/JPEG', value: 'jpeg' },
                        { id: '3', label: 'WebP', value: 'webp' },
                    ]
                },
                {
                    id: 'status',
                    name: 'Status',
                    options: [
                        { id: '1', label: 'Active', value: 'active' },
                        { id: '2', label: 'Inactive', value: 'inactive' },
                    ]
                }
            ]}
            customFilter={customFilter as any}
            customSearch={customSearch as any}
            onAdd={onUploadClick}
            renderStatsRow={selectable ? renderSelectionBar : undefined}
        />
    );
};
