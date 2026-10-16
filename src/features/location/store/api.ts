import axios from '@/utils/Http';

export const fetchLocationData = async () => {
    return await axios.get('/admin/locations');
};

export const createLocationApi = async (data: any) => {
    return await axios.post('/admin/locations', data);
};

export const deleteLocationApi = async (id: number) => {
    return await axios.delete(`/admin/locations/${id}`);
};

export const updateLocationApi = async (id: number, data: any) => {
    return await axios.put(`/admin/locations/${id}`, data);
};

export const reorderLocationApi = async (data: { id: number; newPosition: number }) => {
    return await axios.patch('/admin/locations/reorder', data);
};

export const fetchPincodeData = async (locationId: number) => {
    return await axios.get(`/admin/locations/${locationId}/pincodes`);
};

export const createPincodeApi = async (data: any) => {
    return await axios.post('/admin/locations/pincodes', data);
};

export const deletePincodeApi = async (id: number) => {
    return await axios.delete(`/admin/locations/pincodes/${id}`);
};

export const updatePincodeApi = async (id: number, data: any) => {
    return await axios.put(`/admin/locations/pincodes/${id}`, data);
};

export const fetchLocationSubCategoriesApi = async (locationId: number) => {
    return await axios.get(`/admin/locations/${locationId}/subcategories`);
};

export const fetchLocationCategoriesApi = async (locationId: number) => {
    return await axios.get(`/admin/locations/${locationId}/categories`);
};

/** PATCH /admin/locations/{locationId}/categories/{mapperId}/toggle — mapperId is the junction row `id`. */
export const toggleLocationCategoryMappingApi = async (locationId: number, mapperId: number) => {
    return await axios.patch(`/admin/locations/${locationId}/categories/${mapperId}/toggle`);
};

/** PATCH /admin/locations/{locationId}/subcategories/{mapperId}/toggle — mapperId is the junction row `id`. */
export const toggleLocationSubCategoryMappingApi = async (locationId: number, mapperId: number) => {
    return await axios.patch(`/admin/locations/${locationId}/subcategories/${mapperId}/toggle`);
};

/** GET /admin/locations/city/{city} */
export const fetchLocationsByCityApi = async (city: string) => {
    return await axios.get(`/admin/locations/city/${encodeURIComponent(city)}`);
};
