import { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Loader2 } from 'lucide-react';
import { Dropdown } from '@/components/common/Dropdown';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { SlugInput } from '@/components/common/SlugInput';
import { slugError, slugify } from '@/utils/slug';

export interface CategoryFormData {
    name: string;
    description: string;
    slug: string;
    isActive: boolean;
}

interface CategoryFormProps {
    initialData?: { name: string; description?: string; slug?: string; isActive: boolean };
    onSubmit: (data: CategoryFormData) => void;
    onCancel: () => void;
    submitLabel: string;
    isLoading?: boolean;
    /** Other categories, to stop two using the same slug. */
    existing?: { id: number; slug?: string | null }[];
    currentId?: number | null;
}

export const CategoryForm = ({ initialData, onSubmit, onCancel, submitLabel, isLoading, existing = [], currentId }: CategoryFormProps) => {
    const [formData, setFormData] = useState<CategoryFormData>({
        name: initialData?.name || '',
        description: initialData?.description || '',
        slug: initialData?.slug || '',
        isActive: initialData?.isActive ?? true,
    });
    // New categories (or ones without a slug) follow the name; an existing slug stays put so live URLs don't change.
    const [autoSlug, setAutoSlug] = useState(!initialData?.slug);
    const [touched, setTouched] = useState(false);

    const slug = autoSlug ? slugify(formData.name) : formData.slug;
    const taken = !!slug && existing.some((c) => c.id !== currentId && (c.slug || '').toLowerCase() === slug);
    const error = slugError(slug, { taken });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setTouched(true);
        if (error) return;
        onSubmit({ ...formData, slug, description: formData.description || '' });
    };

    return (
        <form onSubmit={handleSubmit} className='space-y-3 pt-3 relative'>
            {isLoading && (
                <div className="absolute inset-0 dark:bg-gray-900/50 flex items-center justify-center z-50">
                    <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
                </div>
            )}
            <div>
                <Input
                    label="Category Name"
                    type='text'
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    disabled={isLoading}
                />
            </div>
            <SlugInput
                value={slug}
                onChange={(value) => setFormData({ ...formData, slug: value })}
                auto={autoSlug}
                onAutoChange={(auto) => {
                    if (!auto) setFormData((f) => ({ ...f, slug }));
                    setAutoSlug(auto);
                }}
                pathPrefix="/category/"
                error={touched || taken ? error : null}
                disabled={isLoading}
            />
            <div>
                <Textarea
                    label="Description"
                    rows={3}
                    value={formData.description || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    disabled={isLoading}
                />
            </div>
            <div>
                <Dropdown
                    label="Status"
                    options={[
                        { label: 'Active', value: 'true' },
                        { label: 'Inactive', value: 'false' }
                    ]}
                    value={formData.isActive ? 'true' : 'false'}
                    onChange={(value) => setFormData({ ...formData, isActive: value === 'true' })}
                    placeholder="Select Status"
                    searchable={false}
                    disabled={isLoading}
                />
            </div>
            <div className='flex justify-end gap-3 mt-3'>
                <Button type='button' variant='secondary' onClick={onCancel} disabled={isLoading}>Cancel</Button>
                <Button type='submit' variant='default' disabled={isLoading}>
                    {isLoading ? 'Saving...' : submitLabel}
                </Button>
            </div>
        </form>
    );
};
