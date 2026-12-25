import { BRAND } from './brand';

export const ADMIN_CONFIG = {
    // Brand name comes from env; see src/config/brand.ts.
    name: `${BRAND.name} Admin`,
    logo: '/logo.png',
    version: '1.0.0',
};

export const TABS = {
    GENERAL: { id: 'general', label: 'General Information', labelShort: 'General Info' },
    INCLUSIONS: { id: 'inclusions', label: 'Inclusions' },
    LOCATIONS: { id: 'locations', label: 'Locations' },
    POLICIES: { id: 'policies', label: 'Cancellation Policy' },
    ADDONS: { id: 'addons', label: 'Add-ons' },
    IMAGES: { id: 'images', label: 'Images' },
    DETAILS: { id: 'details', label: 'Details' },
    SUB_CATEGORIES: { id: 'subcategories', label: 'Sub Categories' },
    CATEGORIES: { id: 'categories', label: 'Categories' },
    PROMOTIONS: { id: 'promotions', label: 'Promotions' },
};

export const TAB_DATA = Object.values(TABS);

export const ITEM_ID_PREFIX = 'FMA';
