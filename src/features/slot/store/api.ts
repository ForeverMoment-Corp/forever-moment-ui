import axios from '@/utils/Http';

export const fetchSlotData = async () => {
    return await axios.get('/admin/timeslots');
};

export const createSlot = async (data: any) => {
    return await axios.post('/admin/timeslots', data);
};

export const updateSlot = async (id: number, data: any) => {
    return await axios.put(`/admin/timeslots/${id}`, data);
};

export const deleteSlot = async (id: number) => {
    return await axios.delete(`/admin/timeslots/${id}`);
};

/** PATCH /admin/timeslots/{id}/toggle — flips isActive; the response carries no body. */
export const toggleSlotActiveApi = async (id: number) => {
    return await axios.patch(`/admin/timeslots/${id}/toggle`);
};

/** GET /admin/timeslots/search?label= — server-side label search. */
export const searchSlotsApi = async (label: string) => {
    return await axios.get('/admin/timeslots/search', { params: { label } });
};

/** GET /admin/timeslots/time-range?startTime=HH:mm&endTime=HH:mm */
export const fetchSlotsByTimeRangeApi = async (startTime: string, endTime: string) => {
    return await axios.get('/admin/timeslots/time-range', { params: { startTime, endTime } });
};

/**
 * PATCH /admin/reorder — despite the generic path, the backend handler lives in
 * ExperienceTimeSlotControllerAdmin and reorders TimeSlot rows.
 */
export const reorderSlotApi = async (data: { id: number; newPosition: number }) => {
    return await axios.patch('/admin/reorder', data);
};
