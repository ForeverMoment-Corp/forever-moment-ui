import React from 'react';
import { Component } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { AssociationList } from '@/components/common/AssociationList';
import { toggleLocationCategoryMapping } from '@/features/location/store/actions';
import { MappingActiveList } from './MappingActiveList';

interface LocationCategoryTabProps {
    location: any;
    allCategories: any[];
    onAssociate: (locationId: number, categoryId: number, data: any) => Promise<any>;
    onDisassociate: (locationId: number, categoryId: number) => Promise<any>;
    onSuccess?: () => void;
}

export const LocationCategoryTab: React.FC<LocationCategoryTabProps> = ({
    location,
    allCategories,
    onAssociate,
    onDisassociate,
    onSuccess
}) => {
    const assignedIds = location?.categories?.map((c: any) => c.categoryId) || [];
    const dispatch = useDispatch<any>();

    // Attached junction rows (id = mapperId) with their active flag, for the toggle list.
    const mappingRows = (location?.categories || [])
        .filter((row: any) => row?.id != null)
        .map((row: any) => ({
            mapperId: row.id,
            title: row.categoryName || `#${row.categoryId}`,
            subtitle: row.categorySlug || undefined,
            isActive: Boolean(row.isActive ?? row.active),
        }));

    const handleToggle = async (categoryId: number, isAssigned: boolean) => {
        try {
            if (isAssigned) {
                await onDisassociate(location.id, categoryId);
            } else {
                await onAssociate(location.id, categoryId, { displayOrder: 0, active: true });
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
                icon={Component}
                heading="Attached categories · visibility in this location"
                onToggle={(mapperId) => dispatch(toggleLocationCategoryMapping(location.id, mapperId))}
                emptyLabel="Attach one below to manage its visibility here."
            />
            <div className="flex-1 min-h-0">
                <AssociationList
                    items={allCategories}
                    assignedIds={assignedIds}
                    onToggle={handleToggle}
                    icon={Component}
                    entityName="categories"
                    searchPlaceholder="Search categories..."
                    emptyLabel="No categories found."
                    renderLabel={(cat) => ({
                        title: cat.name,
                        subtitle: cat.description || 'No description',
                    })}
                />
            </div>
        </div>
    );
};
