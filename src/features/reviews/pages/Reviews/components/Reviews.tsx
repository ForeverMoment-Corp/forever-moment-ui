import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Modal } from '@/components/common/Modal';
import { DeleteModal } from '@/components/common/DeleteModal';
import type { RootState } from '@/store/store';
import {
    approveReview,
    createReview,
    deleteReview,
    getReviewById,
    getReviewExperiences,
    getReviews,
    rejectReview,
    updateReview,
} from '../../../store/actions';
import type { Review, ReviewFilters, ReviewPayload } from '../../../store/api';
import { ReviewForm, type ReviewFormData } from './ReviewForm';
import { ReviewsSplitView, type ReviewStatusFilter } from './ReviewsSplitView';

const EMPTY_REVIEW_FORM: ReviewFormData = {
    experienceId: '',
    rating: 0,
    title: '',
    comment: '',
    reviewerName: '',
    reviewerEmail: '',
};

const toFormData = (review: Review): ReviewFormData => ({
    experienceId: review.experienceId != null ? String(review.experienceId) : '',
    rating: review.rating,
    title: review.title || '',
    comment: review.comment || '',
    reviewerName: review.reviewerName || '',
    reviewerEmail: review.reviewerEmail || '',
});

const toPayload = (form: ReviewFormData): ReviewPayload => ({
    experienceId: Number(form.experienceId),
    rating: form.rating,
    title: form.title.trim(),
    comment: form.comment.trim(),
    reviewerName: form.reviewerName.trim(),
    reviewerEmail: form.reviewerEmail.trim() || undefined,
});

const Reviews = () => {
    const dispatch = useDispatch<any>();
    const { data, experiences, loading, saving, moderatingId, error } = useSelector((state: RootState) => state.reviews);

    const [statusFilter, setStatusFilter] = useState<ReviewStatusFilter>('ALL');
    const [experienceFilter, setExperienceFilter] = useState('');
    const [selectedReviewId, setSelectedReviewId] = useState<number | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingReview, setEditingReview] = useState<Review | null>(null);
    const [openingEditId, setOpeningEditId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);

    const filters = useMemo<ReviewFilters>(() => ({
        experienceId: experienceFilter ? Number(experienceFilter) : null,
        approved: statusFilter === 'ALL' ? undefined : statusFilter === 'APPROVED',
    }), [statusFilter, experienceFilter]);

    // Fill in experience names the review DTO may not carry
    const reviews = useMemo(() => {
        const names = new Map(experiences.map(e => [e.id, e.name]));
        return data.map(r => (r.experienceName || r.experienceId == null
            ? r
            : { ...r, experienceName: names.get(r.experienceId) ?? null }));
    }, [data, experiences]);

    // Derived so the details panel reflects approvals/edits as soon as they land
    const selectedReview = reviews.find(r => r.id === selectedReviewId) ?? null;

    useEffect(() => {
        dispatch(getReviewExperiences());
    }, [dispatch]);

    useEffect(() => {
        dispatch(getReviews(filters));
    }, [dispatch, filters]);

    useEffect(() => {
        if (error) {
            toast.error(error);
        }
    }, [error]);

    const handleSelect = (review: Review | null) => {
        setSelectedReviewId(review?.id ?? null);
        if (review) {
            // Refresh the opened review from GET /admin/reviews/{id}
            dispatch(getReviewById(review.id)).catch(() => undefined);
        }
    };

    const handleRefresh = () => dispatch(getReviews(filters));

    const handleOpenCreate = () => {
        setEditingReview(null);
        setIsModalOpen(true);
    };

    const handleOpenEdit = async (review: Review) => {
        setOpeningEditId(review.id);
        let fresh: Review | null = null;
        try {
            fresh = await dispatch(getReviewById(review.id));
        } catch {
            // Fall back to the list copy; the failure is already toasted
        } finally {
            setOpeningEditId(null);
        }
        setEditingReview(fresh ?? review);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingReview(null);
    };

    const handleFormSubmit = async (form: ReviewFormData) => {
        const payload = toPayload(form);
        try {
            if (editingReview) {
                await dispatch(updateReview(editingReview.id, payload));
                toast.success('Review updated successfully');
            } else {
                const created: Review | null = await dispatch(createReview(payload));
                toast.success('Review added and published');
                // The create response may not be returned; reload so the new review shows up
                if (!created) dispatch(getReviews(filters, true));
            }
            handleCloseModal();
        } catch (e) {
            console.error('Failed to save review', e);
        }
    };

    const handleApprove = async (review: Review) => {
        try {
            await dispatch(approveReview(review.id));
            toast.success('Review approved and now public');
        } catch (e) {
            console.error('Failed to approve review', e);
        }
    };

    const handleReject = async (review: Review) => {
        try {
            await dispatch(rejectReview(review.id));
            toast.success('Review rejected and hidden');
        } catch (e) {
            console.error('Failed to reject review', e);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await dispatch(deleteReview(deleteTarget.id));
            toast.success('Review deleted successfully');
            if (selectedReviewId === deleteTarget.id) setSelectedReviewId(null);
            setDeleteTarget(null);
        } catch (e) {
            console.error('Failed to delete review', e);
        }
    };

    return (
        <div className="reviews-page-container w-full h-full flex flex-col">
            <ReviewsSplitView
                reviews={reviews}
                experiences={experiences}
                loading={loading}
                moderatingId={moderatingId}
                openingEditId={openingEditId}
                selectedReview={selectedReview}
                setSelectedReview={handleSelect}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                experienceFilter={experienceFilter}
                onExperienceFilterChange={setExperienceFilter}
                onRefresh={handleRefresh}
                onAdd={handleOpenCreate}
                onEdit={handleOpenEdit}
                onDelete={setDeleteTarget}
                onApprove={handleApprove}
                onReject={handleReject}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingReview ? 'Edit Review' : 'Add Review'}
                description={editingReview ? undefined : 'Reviews added here are published immediately.'}
                className="sm:max-w-xl"
            >
                <ReviewForm
                    key={editingReview?.id ?? 'new'}
                    initialData={editingReview ? toFormData(editingReview) : {
                        ...EMPTY_REVIEW_FORM,
                        experienceId: experienceFilter,
                    }}
                    experiences={experiences}
                    onSubmit={handleFormSubmit}
                    onCancel={handleCloseModal}
                    submitLabel={editingReview ? 'Update' : 'Publish review'}
                    isLoading={saving}
                />
            </Modal>

            <DeleteModal
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
                itemType="review"
                title="Delete Review"
                description={`Delete the review by ${deleteTarget?.reviewerName || 'this guest'}? It will be removed from the site.`}
            />
        </div>
    );
};

export default Reviews;
