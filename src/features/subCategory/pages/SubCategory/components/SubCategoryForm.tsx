import { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Dropdown } from '@/components/common/Dropdown';
import { Input } from '@/components/common/Input';
import { Loader2 } from 'lucide-react';
import { Textarea } from '@/components/common/Textarea';
import { SlugInput } from '@/components/common/SlugInput';
import { slugError, slugify } from '@/utils/slug';

export interface SubCategoryFormData {
    name: string;
    description: string;
    slug: string;
    isActive: boolean;
    categoryId: number;
}

interface SubCategoryFormProps {
    initialData?: { name: string; description?: string; slug?: string; isActive: boolean; categoryId?: number };
    onSubmit: (data: SubCategoryFormData) => void;
    onCancel: () => void;
    submitLabel: string;
    categories: any[];
    loading?: boolean;
    /** Other sub-categories, to stop two using the same slug (the backend requires one). */
    existing?: { id: number; slug?: string | null }[];
    currentId?: number | null;
}

export const SubCategoryForm = ({ initialData, onSubmit, onCancel, submitLabel, categories, loading, existing = [], currentId }: SubCategoryFormProps) => {
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        description: initialData?.description || '',
        slug: initialData?.slug || '',
        isActive: initialData?.isActive ?? true,
        categoryId: initialData?.categoryId || (categories?.length > 0 ? categories[0].id : '')
    });

    const categoryOptions = categories?.map(cat => ({
        label: cat.name,
        value: String(cat.id)
    })) || [];

    // New sub-categories (or ones without a slug) follow the name; an existing slug stays put so live URLs don't change.
    const [autoSlug, setAutoSlug] = useState(!initialData?.slug);
    const [touched, setTouched] = useState(false);
    const slug = autoSlug ? slugify(formData.name) : formData.slug;
    const taken = !!slug && existing.some((s) => s.id !== currentId && (s.slug || '').toLowerCase() === slug);
    const error = slugError(slug, { required: true, taken });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setTouched(true);
        if (error) return;
        onSubmit({ ...formData, slug, categoryId: Number(formData.categoryId) });
    };

    return (
        <form onSubmit={handleSubmit} className='space-y-3 pt-3 relative'>
            {loading && (
                <div className="absolute inset-0 dark:bg-gray-900/50 flex items-center justify-center z-50">
                    <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
                </div>
            )}
            <div>
                <Input
                    label="Sub Category Name"
                    type='text'
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    disabled={loading}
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
                pathPrefix="/collection/"
                pathSuffix={currentId ? `-${currentId}` : '-<id>'}
                error={touched || taken ? error : null}
                disabled={loading}
            />
            <div>
                <Textarea
                    label="Description"
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    disabled={loading}
                />
            </div>
            <div>
                <Dropdown
                    label="Category"
                    options={categoryOptions}
                    value={String(formData.categoryId)}
                    onChange={(value) => setFormData({ ...formData, categoryId: Number(value) })}
                    placeholder="Select Category"
                    searchable={true}
                    disabled={loading}
                />
            </div>
            <div>
                <Dropdown
                    label="Status"
                    options={[
                        { label: 'Active', value: 'true' },
                        { label: 'Inactive', value: 'false' }
                    ]}
                    value={String(formData.isActive)}
                    onChange={(value) => setFormData({ ...formData, isActive: value === 'true' })}
                    placeholder="Select Status"
                    searchable={false}
                    disabled={loading}
                />
            </div>
            <div className='flex justify-end gap-3 mt-3'>
                <Button type='button' variant='secondary' onClick={onCancel} disabled={loading}>Cancel</Button>
                <Button type='submit' variant='default' disabled={loading}>
                    {loading ? 'Saving...' : submitLabel}
                </Button>
            </div>
        </form>
    );

};
