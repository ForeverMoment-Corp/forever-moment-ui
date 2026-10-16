import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MapPin, X } from 'lucide-react';
import { getLocationsByCity } from '@/features/location/store/actions';
import type { RootState } from '@/store/store';
import { LocationDetails } from './LocationDetails';
import { Pincode } from './Pincode';
import { LocationSubCategoryTab } from './LocationSubCategoryTab';
import { LocationCategoryTab } from './LocationCategoryTab';
import { EditableStatusBadge } from '@/components/common/EditableStatusBadge';
import { RowActions } from '@/components/common/RowActions';
import { cn } from '@/utils/cn';
import { CrudSplitViewLayout } from '@/components/common/CrudSplitViewLayout';
import { ITEM_ID_PREFIX, TABS } from '@/config/constants';

export const LocationSplitView = ({
    locations,
    handleOpenModal,
    handleDeleteClick,
    selectedLocation,
    setSelectedLocation,
    loading,
    updateLocation,
    handleDragReorder,
    allSubCategories,
    locationSubCategories,
    getLocationSubCategories,
    associateLocation,
    disassociateLocation,
    allCategories,
    locationCategories,
    getLocationCategories,
    associateCategory,
    disassociateCategory
}: any) => {
    const dispatch = useDispatch<any>();
    const { byCity, byCityFor, loadingByCity } = useSelector((state: RootState) => state.location);

    /** Server-side city filter (GET /admin/locations/city/{city}); '' = all locations. */
    const [cityFilter, setCityFilter] = useState('');

    const cityOptions = useMemo(() => {
        const seen = new Map<string, string>();
        (locations || []).forEach((loc: any) => {
            const city = (loc.city || '').trim();
            if (city && !seen.has(city.toLowerCase())) seen.set(city.toLowerCase(), city);
        });
        return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
    }, [locations]);

    // Re-query whenever the full list changes too, so edits/toggles show up in the filtered view.
    useEffect(() => {
        if (cityFilter) dispatch(getLocationsByCity(cityFilter));
    }, [cityFilter, locations, dispatch]);

    const cityActive = Boolean(cityFilter);
    const cityRows: any[] = cityActive && byCityFor === cityFilter ? byCity : [];
    const visibleLocations = cityActive ? cityRows : locations;

    const renderStatsRow = useMemo(() => () => (
        <div className="flex flex-wrap items-center gap-2 w-full">
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                <MapPin size={14} /> City
            </span>
            <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                aria-label="Filter locations by city"
                className={cn(
                    'h-8 min-w-[180px] rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] text-slate-700 outline-none transition-all',
                    'focus:border-[var(--accent)] focus:ring-[3px] focus:ring-[var(--accent-ring)] dark:border-gray-700 dark:bg-gray-900 dark:text-slate-200',
                    cityActive && 'border-[var(--accent)] text-[var(--accent)]'
                )}
            >
                <option value="">All cities</option>
                {cityOptions.map((city) => (
                    <option key={city} value={city}>{city}</option>
                ))}
            </select>
            {cityActive && (
                <>
                    <button
                        type="button"
                        onClick={() => setCityFilter('')}
                        className="h-8 flex items-center gap-1.5 text-[13px] font-medium px-3 rounded-lg whitespace-nowrap transition-all border border-slate-200 bg-white text-slate-700 dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-light)]"
                    >
                        <X size={13} /> Clear
                    </button>
                    <span className="text-[12px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {loadingByCity ? 'Loading…' : `${cityRows.length} location${cityRows.length === 1 ? '' : 's'} · reordering disabled`}
                    </span>
                </>
            )}
        </div>
    ), [cityFilter, cityOptions, cityActive, loadingByCity, cityRows.length]);

    useEffect(() => {
        if (selectedLocation?.id) {
            getLocationSubCategories(selectedLocation.id);
            getLocationCategories(selectedLocation.id);
        }
    }, [selectedLocation?.id, getLocationSubCategories, getLocationCategories]);

    const columns = [
        {
            header: 'Name',
            accessorKey: 'name',
            className: 'w-[25%] min-w-[150px] px-3 text-left font-semibold text-slate-900 dark:text-white whitespace-nowrap',
            render: (loc: any) => (
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "h-7 px-2 min-w-[32px] w-auto rounded-[6px] flex items-center gap-1.5 font-bold text-[11px] shrink-0",
                        "bg-[#f4f6f8] text-slate-500 border border-slate-200/60 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400"
                    )}>
                        <span className="text-[12px] leading-none">📝</span>
                        {`${ITEM_ID_PREFIX}-${loc.id}`}
                    </div>
                    <span>{loc.name}</span>
                </div>
            )
        },
        {
            header: 'City',
            accessorKey: 'city',
            className: 'w-[20%] min-w-[120px] px-3 text-left text-slate-600 dark:text-slate-300',
            render: (loc: any) => <span>{loc.city || '-'}</span>
        },
        {
            header: 'State',
            accessorKey: 'state',
            className: 'w-[20%] min-w-[120px] px-3 text-left text-slate-600 dark:text-slate-300',
            render: (loc: any) => <span>{loc.state || '-'}</span>
        },
        {
            header: 'Country',
            accessorKey: 'country',
            className: 'w-[15%] min-w-[100px] px-3 text-left text-slate-600 dark:text-slate-300',
            render: (loc: any) => <span>{loc.country || '-'}</span>
        },
        {
            header: 'Status',
            preventRowClick: true,
            className: 'w-[10%] min-w-[100px] px-3 text-left',
            render: (loc: any) => (
                <EditableStatusBadge
                    status={loc.isActive ? 'Active' : 'Inactive'}
                    options={['Active', 'Inactive']}
                    onChange={async (val) => {
                        const newStatus = val === 'Active';
                        if (newStatus === loc.isActive) return;
                        try {
                            await updateLocation(loc.id, {
                                name: loc.name,
                                city: loc.city || "",
                                state: loc.state || "",
                                country: loc.country || "",
                                address: loc.address || "",
                                latitude: loc.latitude || 0,
                                longitude: loc.longitude || 0,
                                isActive: newStatus
                            });
                        } catch (e) { console.error(e); }
                    }}
                />
            )
        },
        {
            header: 'Actions',
            preventRowClick: true,
            className: 'w-[10%] min-w-[80px] px-3 text-right',
            render: (loc: any) => (
                <div onClick={(e) => e.stopPropagation()}>
                    <RowActions
                        onEdit={() => handleOpenModal(loc)}
                        onDelete={() => handleDeleteClick(loc.id)}
                    />
                </div>
            )
        }
    ];

    const renderListItem = useCallback((loc: any, isSelected: boolean) => (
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
            <div className={cn(
                "h-7 px-2 min-w-[40px] w-auto rounded-[6px] flex items-center gap-1.5 font-bold text-[11px] shrink-0 ml-1",
                "bg-[#f4f6f8] text-slate-500 border border-slate-200/60 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400"
            )}>
                <span className="text-[12px] leading-none">📝</span>
                {`${ITEM_ID_PREFIX}-${loc.id}`}
            </div>
            <div className="flex-1 min-w-0">
                <div className={cn(
                    "font-semibold text-[13.5px] truncate mb-0.5 transition-colors",
                    isSelected ? "text-[var(--accent)]" : "text-slate-900 dark:text-slate-100 group-hover:text-[var(--accent)]"
                )}>{loc.name}</div>
                <div className="text-xs text-slate-400 dark:text-slate-500 truncate">{loc.state || 'Unknown State'}, {loc.country || 'Unknown'}</div>
            </div>
            <div className={cn(
                "w-2 h-2 rounded-full shrink-0 shadow-sm",
                loc.isActive ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
            )} />
        </div>
    ), []);

    const renderDetailsPanel = useCallback((loc: any, activeTab: string, dirtyState: any) => {
        if (activeTab === TABS.GENERAL.id) {
            return (
                <LocationDetails
                    location={loc}
                    updateLocation={updateLocation}
                    onDirtyChange={dirtyState.handleDirtyChange}
                />
            );
        }
        if (activeTab === "pincodes") {
            return (
                <div className="h-full">
                    <Pincode locationId={loc.id} />
                </div>
            );
        }
        if (activeTab === TABS.SUB_CATEGORIES.id) {
            return (
                <LocationSubCategoryTab
                    location={{ ...loc, subCategories: locationSubCategories }}
                    allSubCategories={allSubCategories}
                    onAssociate={associateLocation}
                    onDisassociate={disassociateLocation}
                    onSuccess={() => getLocationSubCategories(loc.id)}
                />
            );
        }
        if (activeTab === TABS.CATEGORIES.id) {
            return (
                <LocationCategoryTab
                    location={{ ...loc, categories: locationCategories }}
                    allCategories={allCategories}
                    onAssociate={associateCategory}
                    onDisassociate={disassociateCategory}
                    onSuccess={() => getLocationCategories(loc.id)}
                />
            );
        }
        return null;
    }, [updateLocation, allSubCategories, locationSubCategories, associateLocation, disassociateLocation, allCategories, locationCategories, associateCategory, disassociateCategory]);

    const customFilter = useCallback((loc: any, activeFilters: Record<string, string[]>) => {
        if (activeFilters.status && activeFilters.status.length > 0) {
            const isActiveString = loc.isActive ? 'true' : 'false';
            return activeFilters.status.includes(isActiveString);
        }
        return true;
    }, []);

    const customSearch = useCallback((loc: any, search: string) => {
        const query = search.toLowerCase();
        return loc.name.toLowerCase().includes(query) || (loc.city && loc.city.toLowerCase().includes(query));
    }, []);

    return (
        <CrudSplitViewLayout
            data={visibleLocations || []}
            loading={loading || (cityActive && loadingByCity)}
            resourceName="Location"
            resourceNamePlural="Locations"
            selectedItem={selectedLocation}
            onSelectItem={setSelectedLocation}
            columns={columns}
            keyExtractor={(item: any) => item.id}
            onDragReorder={cityActive ? undefined : handleDragReorder}
            renderStatsRow={renderStatsRow}
            renderListItem={renderListItem}
            tabs={[
                { id: TABS.GENERAL.id, label: TABS.GENERAL.label },
                { id: "pincodes", label: "Pincodes & Service Areas" },
                { id: TABS.CATEGORIES.id, label: TABS.CATEGORIES.label },
                { id: TABS.SUB_CATEGORIES.id, label: TABS.SUB_CATEGORIES.label }
            ]}
            renderDetailsPanel={renderDetailsPanel}
            filterConfig={[
                {
                    id: 'status',
                    name: 'Status',
                    options: [
                        { id: '1', label: 'Active', value: 'true' },
                        { id: '2', label: 'Inactive', value: 'false' },
                    ]
                }
            ]}
            customFilter={customFilter}
            customSearch={customSearch}
            onAdd={() => handleOpenModal()}
        />
    );
};
