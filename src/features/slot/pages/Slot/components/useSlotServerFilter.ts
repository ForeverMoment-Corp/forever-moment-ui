import { useEffect, useRef, useState } from 'react';

interface SlotServerFilterDeps {
    searchSlots: (label: string) => Promise<any>;
    getSlotsByTimeRange: (startTime: string, endTime: string) => Promise<any>;
    clearSlotFilter: () => void;
}

const SEARCH_DEBOUNCE_MS = 350;

/**
 * State for the server-side time-slot filters: a debounced label search
 * (GET /admin/timeslots/search) and a start/end time range (GET /admin/timeslots/time-range).
 * The two are mutually exclusive — starting one clears the other — because the backend
 * offers no combined query. Kept in the split view (not the toolbar) so it survives the
 * toolbar unmounting while an item is open.
 */
export const useSlotServerFilter = ({ searchSlots, getSlotsByTimeRange, clearSlotFilter }: SlotServerFilterDeps) => {
    const [label, setLabelState] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [rangeApplied, setRangeApplied] = useState(false);
    const touched = useRef(false);

    useEffect(() => {
        if (!touched.current) return;
        const query = label.trim();
        const timer = setTimeout(() => {
            if (query) {
                searchSlots(query);
            } else if (!rangeApplied) {
                clearSlotFilter();
            }
        }, SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timer);
        // rangeApplied is only read so emptying the box does not wipe an applied range
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [label]);

    const setLabel = (value: string) => {
        touched.current = true;
        setLabelState(value);
        if (value.trim() && rangeApplied) {
            setRangeApplied(false);
            setStartTime('');
            setEndTime('');
        }
    };

    const applyRange = () => {
        if (!startTime || !endTime) return;
        touched.current = false; // the label reset below must not trigger a clear
        setLabelState('');
        setRangeApplied(true);
        getSlotsByTimeRange(startTime, endTime);
    };

    const clearRange = () => {
        setStartTime('');
        setEndTime('');
        setRangeApplied(false);
        if (!label.trim()) clearSlotFilter();
    };

    const active = Boolean(label.trim()) || rangeApplied;

    return { label, setLabel, startTime, setStartTime, endTime, setEndTime, rangeApplied, applyRange, clearRange, active };
};

export type SlotServerFilter = ReturnType<typeof useSlotServerFilter>;
