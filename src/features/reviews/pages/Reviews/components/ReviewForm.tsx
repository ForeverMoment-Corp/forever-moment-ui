import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Dropdown } from '@/components/common/Dropdown';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import type { ReviewExperienceOption } from '../../../store/api';
import { StarPicker } from './ReviewStars';

export interface ReviewFormData {
    experienceId: string;
    rating: number;
    title: string;
    comment: string;
    reviewerName: string;
    reviewerEmail: string;
}

const TITLE_MAX_LENGTH = 150;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ReviewFormProps {
    initialData: ReviewFormData;
    experiences: ReviewExperienceOption[];
    onSubmit: (data: ReviewFormData) => void;
    onCancel: () => void;
    submitLabel: string;
    isLoading?: boolean;
}

export const ReviewForm = ({ initialData, experiences, onSubmit, onCancel, submitLabel, isLoading }: ReviewFormProps) => {
    const [formData, setFormData] = useState<ReviewFormData>(initialData);

    const set = <K extends keyof ReviewFormData>(key: K, value: ReviewFormData[K]) =>
        setFormData(prev => ({ ...prev, [key]: value }));

    const emailError = formData.reviewerEmail.trim() !== '' && !EMAIL_PATTERN.test(formData.reviewerEmail.trim())
        ? 'Enter a valid email address'
        : undefined;

    const isValid = formData.experienceId !== ''
        && formData.rating >= 1 && formData.rating <= 5
        && formData.reviewerName.trim() !== ''
        && formData.title.length <= TITLE_MAX_LENGTH
        && !emailError;

    const experienceOptions = experiences.map(e => ({ value: String(e.id), label: e.name }));
    // Keep the current experience selectable even if it is missing from /admin/experiences
    if (formData.experienceId && !experienceOptions.some(o => o.value === formData.experienceId)) {
        experienceOptions.unshift({ value: formData.experienceId, label: `Experience #${formData.experienceId}` });
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isValid) return;
        onSubmit({ ...formData });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3 pt-3 relative">
            {isLoading && (
                <div className="absolute inset-0 dark:bg-gray-900/50 flex items-center justify-center z-50">
                    <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
                </div>
            )}
            <Dropdown
                label="Experience"
                options={experienceOptions}
                value={formData.experienceId}
                onChange={(value) => set('experienceId', value)}
                placeholder="Select experience"
                searchPlaceholder="Search experiences..."
                disabled={isLoading}
            />
            <div className="space-y-1">
                <label className="text-[13px] font-medium leading-none text-gray-700 dark:text-gray-300">Rating</label>
                <StarPicker value={formData.rating} onChange={(value) => set('rating', value)} disabled={isLoading} />
            </div>
            <div>
                <Input
                    label="Title"
                    type="text"
                    value={formData.title}
                    maxLength={TITLE_MAX_LENGTH}
                    onChange={(e) => set('title', e.target.value)}
                    placeholder="e.g. An evening we'll never forget"
                    disabled={isLoading}
                />
                <p className="mt-1 text-right text-[11px] text-slate-400">{formData.title.length}/{TITLE_MAX_LENGTH}</p>
            </div>
            <Textarea
                label="Comment"
                value={formData.comment}
                onChange={(e) => set('comment', e.target.value)}
                className="min-h-[120px]"
                placeholder="What the guest said about the experience"
                disabled={isLoading}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                    label="Reviewer name"
                    type="text"
                    value={formData.reviewerName}
                    onChange={(e) => set('reviewerName', e.target.value)}
                    placeholder="e.g. Priya S."
                    required
                    disabled={isLoading}
                />
                <Input
                    label="Reviewer email"
                    type="email"
                    value={formData.reviewerEmail}
                    onChange={(e) => set('reviewerEmail', e.target.value)}
                    placeholder="Optional"
                    error={emailError}
                    disabled={isLoading}
                />
            </div>
            <div className="flex justify-end gap-3 mt-3">
                <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>Cancel</Button>
                <Button type="submit" variant="default" disabled={isLoading || !isValid}>
                    {isLoading ? 'Saving...' : submitLabel}
                </Button>
            </div>
        </form>
    );
};
