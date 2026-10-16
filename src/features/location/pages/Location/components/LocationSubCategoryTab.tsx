import React from 'react';
import { LayoutGrid } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { AssociationList } from '@/components/common/AssociationList';
import { toggleLocationSubCategoryMapping } from '@/features/location/store/actions';
import { MappingActiveList } from './MappingActiveList';

interface LocationSubCategoryTabProps {
    location: any;
    allSubCategories: any[];
    onAssociate: (locationId: number, subCategoryId: number, data: any) => Promise<any>;
    onDisassociate: (locationId: number, subCategoryId: number) => Promise<any>;
    onSuccess?: () => void;
}

export const LocationSubCategoryTab: React.FC<LocationSubCategoryTabProps> = ({
    location,
    allSubCategories,
    onAssociate,
    onDisassociate,
    onSuccess
}) => {
    const assignedIds = location?.subCategories?.map((sc: any) => sc.subCategoryId) || [];
    const dispatch = useDispatch<any>();

    // Attached junction rows (id = mapperId) with their active flag, for the toggle list.
    const mappingRows = (location?.subCategories || [])
        .filter((row: any) => row?.id != null)
        .map((row: any) => ({
            mapperId: row.id,
            title: row.subCategoryName || `#${row.subCategoryId}`,
            subtitle: row.categoryName || row.subCategorySlug || undefined,
            isActive: Boolean(row.isActive ?? row.active),
        }));

    const handleToggle = async (subCategoryId: number, isAssigned: boolean) => {
        try {
            if (isAssigned) {
                await onDisassociate(location.id, subCategoryId);
            } else {
                await onAssociate(location.id, subCategoryId, { displayOrder: 0, active: true });
            }
            onSuccess?.();
        } catch (e) {
            // error handling is done in the action
        }
    };

    return (
        <div className="flex flex-col h-full gap-3">
            <MappingActiveList
                rows={mappingRows}
                icon={LayoutGrid}
                heading="Attached sub categories · visibility in this location"
                onToggle={(mapperId) => dispatch(toggleLocationSubCategoryMapping(location.id, mapperId))}
                emptyLabel="Attach one below to manage its visibility here."
            />
            <div className="flex-1 min-h-0">
                <AssociationList
                    items={allSubCategories}
                    assignedIds={assignedIds}
                    onToggle={handleToggle}
                    icon={LayoutGrid}
                    entityName="sub categories"
                    searchPlaceholder="Search sub categories..."
                    emptyLabel="No sub categories found."
                    renderLabel={(sc) => ({
                        title: sc.name,
                        subtitle: sc.description || 'No description',
                    })}
                />
            </div>
        </div>
    );
};
