import axios from '@/utils/Http';

/**
 * Helpers for the non-platform backend services (booking, payment) that sit behind the same
 * gateway as the platform API. The shared axios instance (auth headers, x-pm-header, global
 * error toasts) is reused; only the base URL changes per call.
 */

export type BackendService = 'booking' | 'payment';

const SERVICE_ENV_OVERRIDES: Record<BackendService, string | undefined> = {
    booking: import.meta.env.VITE_BOOKING_API_URL,
    payment: import.meta.env.VITE_PAYMENT_API_URL,
};

/**
 * Base URL of a gateway service. `/api/platform` becomes `/api/booking`; a base without the
 * `/platform` suffix (e.g. `https://test-api.../api/`) gets the service name appended.
 */
export const serviceBaseUrl = (service: BackendService) => {
    const override = SERVICE_ENV_OVERRIDES[service];
    if (override) return String(override).replace(/\/+$/, '');
    const base = (axios.defaults.baseURL || '').replace(/\/+$/, '');
    if (/\/platform$/.test(base)) return base.replace(/\/platform$/, `/${service}`);
    return `${base}/${service}`;
};

/** Axios config that routes a request to the given gateway service. */
export const serviceConfig = (service: BackendService, config: Record<string, any> = {}) => ({
    ...config,
    baseURL: serviceBaseUrl(service),
});

/** Returns `body.response` for the `{code,status,msg,response}` envelope, otherwise the body itself. */
export const unwrapResponse = <T = any>(body: any): T => {
    if (body && typeof body === 'object' && !Array.isArray(body) && 'response' in body && ('code' in body || 'msg' in body || 'status' in body)) {
        return body.response as T;
    }
    return body as T;
};

/** Error text from an axios error, following the backend's `msg`/`message` fields. */
export const apiErrorMessage = (error: any, fallback: string) =>
    error?.response?.data?.msg || error?.response?.data?.message || error?.message || fallback;

/**
 * Jackson serialises LocalDateTime either as an ISO string or as `[yyyy, M, d, H, m, s?]`.
 * Both become an ISO-like string so `new Date()` / date-fns can format it.
 */
export const toIsoDate = (value: unknown): string | null => {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return new Date(value).toISOString();
    if (Array.isArray(value) && value.length >= 3) {
        const [y, mo, d, h = 0, mi = 0, s = 0] = value.map(Number);
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${y}-${pad(mo)}-${pad(d)}T${pad(h)}:${pad(mi)}:${pad(s)}`;
    }
    return null;
};

export interface PageResult<T> {
    content: T[];
    page: number;
    size: number;
    totalPages: number;
    totalElements: number;
}

/**
 * Normalises a Spring `Page` (`content`, `number`, `totalPages`), a Spring Data `PagedModel`
 * (`content` + `page: {...}`), either inside the platform envelope or bare, or a plain array.
 */
export const toPageResult = <T>(body: any, map: (item: any) => T = (item) => item as T): PageResult<T> => {
    const data = unwrapResponse<any>(body);
    if (Array.isArray(data)) {
        return { content: data.map(map), page: 0, size: data.length, totalPages: 1, totalElements: data.length };
    }
    const obj = data && typeof data === 'object' ? data : {};
    const content: any[] = Array.isArray(obj.content) ? obj.content : [];
    const meta = obj.page && typeof obj.page === 'object' ? obj.page : obj;
    return {
        content: content.map(map),
        page: Number(meta.number ?? obj.pageable?.pageNumber ?? 0) || 0,
        size: Number(meta.size ?? content.length) || content.length,
        totalPages: Number(meta.totalPages ?? 1) || 0,
        totalElements: Number(meta.totalElements ?? content.length) || 0,
    };
};

/** `yyyy-MM-dd` (date input value) to the ISO-8601 local date-time the services expect. */
export const dateInputToIso = (value: string, endOfDay = false) =>
    value ? `${value}T${endOfDay ? '23:59:59' : '00:00:00'}` : undefined;

/** Saves a blob response as a file in the browser. */
export const saveBlob = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** File name from a `Content-Disposition` header, if the server sent one. */
export const fileNameFromDisposition = (header?: string | null) => {
    if (!header) return null;
    const utf = /filename\*=UTF-8''([^;]+)/i.exec(header);
    if (utf) {
        try {
            return decodeURIComponent(utf[1]);
        } catch {
            return utf[1];
        }
    }
    const plain = /filename="?([^";]+)"?/i.exec(header);
    return plain ? plain[1] : null;
};
