/**
 * URL slugs for categories and sub-categories: lowercase letters, digits and single hyphens
 * ("birthday-decoration"). The customer site builds its URLs from them.
 */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "Baby & Welcome Decoration!" → "baby-welcome-decoration" */
export function slugify(text: string): string {
    return text
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .replace(/-{2,}/g, '-');
}

/** Cleans what is being typed into a slug field without fighting the cursor (a trailing "-" is kept). */
export function cleanSlugInput(text: string): string {
    return text
        .toLowerCase()
        .replace(/[\s_]+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-{2,}/g, '-')
        .replace(/^-+/, '');
}

/** Problem with a slug, or null when it is fine. `taken` = another record already uses it. */
export function slugError(slug: string, { required = false, taken = false } = {}): string | null {
    const s = slug.trim();
    if (!s) return required ? 'Slug is required' : null;
    if (!SLUG_PATTERN.test(s)) return 'Use lowercase letters, numbers and single hyphens only';
    if (taken) return 'Another record already uses this slug';
    return null;
}
