import { connect } from 'react-redux';
import {
    getSlotData, createSlot, deleteSlot, updateSlot, resetStatus,
    toggleSlotActive, searchSlots, getSlotsByTimeRange, clearSlotFilter, reorderSlot
} from '@/features/slot/store/actions';
import Slot from './components/Slot';
import type { RootState } from '@/store/store';

const mapStateToProps = (state: RootState) => ({
    data: state.slot.data,
    loading: state.slot.loading,
    error: state.slot.error,
    status: state.slot.status,
    filtered: state.slot.filtered,
    filtering: state.slot.filtering,
});

const mapDispatchToProps = {
    getSlotData,
    createSlot,
    deleteSlot,
    updateSlot,
    resetStatus,
    toggleSlotActive,
    searchSlots,
    getSlotsByTimeRange,
    clearSlotFilter,
    reorderSlot,
};

export default connect(mapStateToProps, mapDispatchToProps)(Slot);
