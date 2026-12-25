/**
 * Brand details, all set from env (VITE_*) so a rename is an .env change, not a code change.
 * The defaults below apply when a variable is missing or empty.
 *
 * index.html reads the same variables at build time (%VITE_BRAND_NAME% …), so set them wherever the
 * app is built and deployed (.env files, Vercel).
 */

const env = (key: string, fallback: string) => {
    const value = import.meta.env[key];
    return typeof value === 'string' && value.trim() ? value.trim() : fallback;
};

const name = env('VITE_BRAND_NAME', 'DecEvent');
const supportEmail = env('VITE_SUPPORT_EMAIL', 'support@decevent.com');

export const BRAND = {
    /** Shown everywhere: sidebar, login, footer, page title. */
    name,
    /** Single letter in the square badge next to the name (sidebar, login). */
    initial: name.charAt(0).toUpperCase(),
    /** Support / admin alert address. */
    supportEmail,
    /** Domain of the support address, used for the staff email placeholder on the login form. */
    emailDomain: supportEmail.split('@')[1] || 'decevent.com',
} as const;

/**
 * Prefix for the login token and user saved in the browser. Changing it signs every current user out,
 * so it keeps the original value by default.
 */
export const STORAGE_PREFIX = env('VITE_STORAGE_PREFIX', 'forever_moment_');
