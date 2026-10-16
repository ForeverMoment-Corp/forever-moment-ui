import { useState, useEffect } from 'react';
import { Button } from '@/components/common/Button';
import { Dropdown } from '@/components/common/Dropdown';
import { Input } from '@/components/common/Input';
import { RichTextEditor } from '@/components/common/RichTextEditor';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export interface ExperiencePayload {
    name: string;
    slug: string;
    tagName: string;
    basePrice: number;
    displayOrder: number;
    isFeatured: boolean;
    isActive: boolean;
    subCategoryId: number; // Keeping 0 for now or hook up to real categories
    shortDescription: string;
    description: string;
    durationMinutes: number;
    maxCapacity: number;
    minAge: number;
    completionTime: number;
    minHours: number;
    termsConditions: string;
    whatToBring: string;
}

interface ExperienceFormProps {
    initialData?: ExperiencePayload;
    subCategories: any[];
    onSubmit: (data: ExperiencePayload) => void;
    isLoading?: boolean;
    /** Id of the experience being edited (null/undefined when creating). */
    experienceId?: number | null;
    /** Slug lookup (GET /admin/experiences/slug/{slug}); resolves to the owning experience or null when free. */
    checkSlug?: (slug: string) => Promise<any | null>;
}

type SlugStatus =
    | { state: 'idle' }
    | { state: 'checking'; slug: string }
    | { state: 'available'; slug: string }
    | { state: 'taken'; slug: string; owner: any }
    | { state: 'unknown'; slug: string };

export const ExperienceForm = ({ initialData, subCategories, onSubmit, isLoading, experienceId, checkSlug }: ExperienceFormProps) => {
    const [slugStatus, setSlugStatus] = useState<SlugStatus>({ state: 'idle' });
    const [formData, setFormData] = useState<ExperiencePayload>(initialData || {
        name: '',
        slug: '',
        tagName: '',
        basePrice: 0,
        displayOrder: 0,
        isFeatured: false,
        isActive: true,
        subCategoryId: 0,
        shortDescription: '',
        description: '',
        durationMinutes: 0,
        maxCapacity: 0,
        minAge: 0,
        completionTime: 0,
        minHours: 0,
        termsConditions: '',
        whatToBring: '',
    });

    // Forget the previous slug check when switching between create / another experience
    // (adjusting state during render instead of in an effect).
    const [slugStatusFor, setSlugStatusFor] = useState(experienceId);
    if (slugStatusFor !== experienceId) {
        setSlugStatusFor(experienceId);
        setSlugStatus({ state: 'idle' });
    }

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData({
                name: '',
                slug: '',
                tagName: '',
                basePrice: 0,
                displayOrder: 0,
                isFeatured: false,
                isActive: true,
                subCategoryId: 0,
                shortDescription: '',
                description: '',
                durationMinutes: 0,
                maxCapacity: 0,
                minAge: 0,
                completionTime: 0,
                minHours: 0,
                termsConditions: '',
                whatToBring: '',
            });
        }
    }, [initialData]);

    /**
     * Looks the slug up and reports whether another experience already uses it. A 404 (free slug)
     * is handled inside the API call, so no global error toast is shown for it. The slug is
     * unchanged in edit mode when it equals the saved one, so no lookup is needed then.
     */
    const runSlugCheck = async (rawSlug: string): Promise<SlugStatus> => {
        const slug = rawSlug.trim();
        if (!checkSlug || !slug) return { state: 'idle' };
        if (experienceId && initialData?.slug && slug === initialData.slug) return { state: 'available', slug };
        setSlugStatus({ state: 'checking', slug });
        try {
            const owner = await checkSlug(slug);
            const next: SlugStatus = owner && Number(owner.id) !== Number(experienceId)
                ? { state: 'taken', slug, owner }
                : { state: 'available', slug };
            setSlugStatus(next);
            return next;
        } catch {
            const next: SlugStatus = { state: 'unknown', slug };
            setSlugStatus(next);
            return next;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const slug = formData.slug.trim();
        const status = slugStatus.state !== 'idle' && slugStatus.state !== 'checking' && slugStatus.state !== 'unknown' && slugStatus.slug === slug
            ? slugStatus
            : await runSlugCheck(slug);
        if (status.state === 'taken') {
            toast.error(`Slug "${slug}" is already used by "${status.owner?.name || `experience #${status.owner?.id}`}"`);
            return;
        }
        onSubmit(formData);
    };

    const statusSlug = slugStatus.state === 'idle' ? null : slugStatus.slug;
    const slugError = slugStatus.state === 'taken' && slugStatus.slug === formData.slug.trim()
        ? `Already used by "${slugStatus.owner?.name || `experience #${slugStatus.owner?.id}`}"`
        : undefined;
    const slugHint = statusSlug === formData.slug.trim()
        ? slugStatus.state === 'checking'
            ? { text: 'Checking availability…', className: 'text-slate-400' }
            : slugStatus.state === 'available'
                ? { text: 'Slug is available', className: 'text-emerald-600 dark:text-emerald-400' }
                : slugStatus.state === 'unknown'
                    ? { text: 'Could not verify the slug — the server will validate it on save', className: 'text-amber-600 dark:text-amber-400' }
                    : null
        : null;

    const subCategoryOptions = (subCategories || []).map((cat: any) => ({
        label: cat.name,
        value: String(cat.id),
    }));

    return (
        <form id="experience-form" onSubmit={handleSubmit} className='space-y-3 pt-3 relative'>
            {isLoading && (
                <div className="absolute inset-0 dark:bg-gray-900/50 flex items-center justify-center z-50">
                    <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                    label="Name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    disabled={isLoading}
                />
                <div>
                    <Input
                        label="Slug"
                        type="text"
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        onBlur={(e) => { runSlugCheck(e.target.value); }}
                        required
                        disabled={isLoading}
                        error={slugError}
                    />
                    {!slugError && slugHint && (
                        <p className={`mt-1 text-[11px] ${slugHint.className}`}>{slugHint.text}</p>
                    )}
                </div>
                <Input
                    label="Tag Name"
                    type="text"
                    value={formData.tagName}
                    onChange={(e) => setFormData({ ...formData, tagName: e.target.value })}
                    disabled={isLoading}
                />
                <Input
                    label="Base Price"
                    type="number"
                    value={formData.basePrice}
                    onChange={(e) => setFormData({ ...formData, basePrice: Number(e.target.value) })}
                    required
                    disabled={isLoading}
                />
                <Dropdown
                    label="Sub-Category"
                    options={subCategoryOptions}
                    value={String(formData.subCategoryId)}
                    onChange={(value) => setFormData({ ...formData, subCategoryId: Number(value) })}
                    placeholder="Select Sub-Category"
                    searchable={true}
                    disabled={isLoading}
                />
                <Input
                    label="Duration (Minutes)"
                    type="number"
                    value={formData.durationMinutes}
                    onChange={(e) => setFormData({ ...formData, durationMinutes: Number(e.target.value) })}
                    disabled={isLoading}
                />
                <Input
                    label="Max Capacity"
                    type="number"
                    value={formData.maxCapacity}
                    onChange={(e) => setFormData({ ...formData, maxCapacity: Number(e.target.value) })}
                    disabled={isLoading}
                />
                <Input
                    label="Min Age"
                    type="number"
                    value={formData.minAge}
                    onChange={(e) => setFormData({ ...formData, minAge: Number(e.target.value) })}
                    disabled={isLoading}
                />
                <Input
                    label="Completion Time"
                    type="number"
                    value={formData.completionTime}
                    onChange={(e) => setFormData({ ...formData, completionTime: Number(e.target.value) })}
                    disabled={isLoading}
                />
                <Input
                    label="Min Hours"
                    type="number"
                    value={formData.minHours}
                    onChange={(e) => setFormData({ ...formData, minHours: Number(e.target.value) })}
                    disabled={isLoading}
                />
                <Dropdown
                    label="Status"
                    options={[
                        { label: 'Active', value: 'Active' },
                        { label: 'Inactive', value: 'Inactive' }
                    ]}
                    value={formData.isActive ? 'Active' : 'Inactive'}
                    onChange={(value) => setFormData({ ...formData, isActive: value === 'Active' })}
                    searchable={false}
                    disabled={isLoading}
                />
            </div>

            <div className="flex gap-4 mt-2 mb-4">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <input
                        type="checkbox"
                        checked={formData.isFeatured}
                        onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                        className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                        disabled={isLoading}
                    />
                    Is Featured
                </label>
            </div>

            <RichTextEditor
                label="Short Description"
                value={formData.shortDescription}
                onChange={(html) => setFormData({ ...formData, shortDescription: html })}
                disabled={isLoading}
                placeholder="A one-line summary…"
                className="min-h-[60px]"
            />

            <RichTextEditor
                label="Description"
                value={formData.description}
                onChange={(html) => setFormData({ ...formData, description: html })}
                disabled={isLoading}
                placeholder="Describe the experience…"
                className="min-h-[140px]"
            />

            <RichTextEditor
                label="What to Bring"
                value={formData.whatToBring}
                onChange={(html) => setFormData({ ...formData, whatToBring: html })}
                disabled={isLoading}
                placeholder="Items guests should bring…"
                className="min-h-[80px]"
            />

            <RichTextEditor
                label="Terms & Conditions"
                value={formData.termsConditions}
                onChange={(html) => setFormData({ ...formData, termsConditions: html })}
                disabled={isLoading}
                placeholder="Terms and conditions…"
                className="min-h-[80px]"
            />
        </form>
    );
};
