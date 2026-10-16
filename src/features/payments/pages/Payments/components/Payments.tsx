import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '@/store/store';
import { useAppDispatch } from '@/store/hooks';
import { apiErrorMessage } from '@/utils/serviceApi';
import { getPayments } from '../../../store/actions';
import { fetchPaymentByIdApi, type Payment, type PaymentFilters } from '../../../store/api';
import { PaymentsSplitView } from './PaymentsSplitView';

const Payments = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { data: payments, page, totalPages, totalElements, filters, loading, error } =
        useSelector((state: RootState) => state.payments);
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
    const [detail, setDetail] = useState<Payment | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailError, setDetailError] = useState<string | null>(null);

    const loadList = useCallback((next: PaymentFilters) => {
        dispatch(getPayments(next));
    }, [dispatch]);

    // Initial load with whatever filters the store already holds (kept across navigation)
    const [initialFilters] = useState(filters);
    useEffect(() => {
        loadList(initialFilters);
    }, [loadList, initialFilters]);

    const loadDetail = useCallback(async (id: number) => {
        setDetailLoading(true);
        setDetailError(null);
        try {
            setDetail(await fetchPaymentByIdApi(id));
        } catch (e) {
            setDetailError(apiErrorMessage(e, 'Failed to load payment'));
        } finally {
            setDetailLoading(false);
        }
    }, []);

    const selectedId = selectedPayment?.id;
    useEffect(() => {
        if (selectedId == null) {
            setDetail(null);
            setDetailError(null);
            return;
        }
        loadDetail(selectedId);
    }, [selectedId, loadDetail]);

    const handleReloadDetail = useCallback(() => {
        if (selectedId != null) loadDetail(selectedId);
    }, [selectedId, loadDetail]);

    const handleRetryList = useCallback(() => loadList(filters), [loadList, filters]);

    const handleOpenBooking = useCallback((bookingId: string) => {
        navigate(`/admin/bookings?bookingId=${encodeURIComponent(bookingId)}`);
    }, [navigate]);

    return (
        <div className="payments-page-container w-full h-full flex flex-col">
            <PaymentsSplitView
                payments={payments}
                loading={loading}
                error={error}
                page={page}
                totalPages={totalPages}
                totalElements={totalElements}
                filters={filters}
                onFiltersChange={loadList}
                onRetry={handleRetryList}
                selectedPayment={selectedPayment}
                onSelectPayment={setSelectedPayment}
                detail={detail}
                detailLoading={detailLoading}
                detailError={detailError}
                onReloadDetail={handleReloadDetail}
                onOpenBooking={handleOpenBooking}
            />
        </div>
    );
};

export default Payments;
