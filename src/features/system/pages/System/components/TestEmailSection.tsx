import { useState } from 'react';
import { useSelector } from 'react-redux';
import { CheckCircle2, Loader2, Mail, Send, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import type { RootState } from '@/store/store';
import { sendTestBookingEmailApi, sendTestEmailApi } from '@/features/bookings/store/api';
import { apiErrorMessage } from '@/utils/serviceApi';
import { Input } from '@/components/common/Input';
import { cn } from '@/utils/cn';
import { SectionCard, toolbarButtonClass } from './SectionCard';

type EmailKind = 'smtp' | 'booking';

interface EmailResult {
    kind: EmailKind;
    to: string;
    ok: boolean;
    data: Record<string, unknown> | string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Statuses the shared axios interceptor already toasts globally
const GLOBALLY_TOASTED = [404, 405, 409, 413, 415];
type HttpError = { response?: { status?: number; data?: Record<string, unknown> | string } };

const isGloballyToasted = (error: HttpError) => {
    const status = error?.response?.status;
    return typeof status === 'number' && (status >= 500 || GLOBALLY_TOASTED.includes(status));
};

const KIND_LABEL: Record<EmailKind, string> = {
    smtp: 'SMTP test email',
    booking: 'Booking template email',
};

export const TestEmailSection = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const [to, setTo] = useState<string>(user?.email || '');
    const [sending, setSending] = useState<EmailKind | null>(null);
    const [touched, setTouched] = useState(false);
    const [result, setResult] = useState<EmailResult | null>(null);

    const trimmed = to.trim();
    const isValid = EMAIL_PATTERN.test(trimmed);
    const emailError = touched && !isValid ? 'Enter a valid email address' : undefined;

    const send = async (kind: EmailKind) => {
        setTouched(true);
        if (!isValid) return;
        setSending(kind);
        try {
            const data = kind === 'smtp' ? await sendTestEmailApi(trimmed) : await sendTestBookingEmailApi(trimmed);
            setResult({ kind, to: trimmed, ok: true, data: data ?? {} });
            toast.success(`${KIND_LABEL[kind]} sent to ${trimmed}`);
        } catch (err) {
            const e = err as HttpError;
            const message = apiErrorMessage(e, `Failed to send ${KIND_LABEL[kind].toLowerCase()}`);
            setResult({ kind, to: trimmed, ok: false, data: e?.response?.data ?? message });
            if (!isGloballyToasted(e)) toast.error(message);
        } finally {
            setSending(null);
        }
    };

    const resultEntries = result && typeof result.data === 'object' && result.data !== null
        ? Object.entries(result.data)
        : [];

    return (
        <SectionCard
            title="Test email"
            description="Send a test email through the booking service to verify SMTP and the booking-confirmed template."
        >
            <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                <div className="flex-1 min-w-0">
                    <Input
                        type="email"
                        icon={Mail}
                        value={to}
                        onChange={(e) => setTo(e.target.value)}
                        onBlur={() => setTouched(true)}
                        placeholder="recipient@example.com"
                        error={emailError}
                        disabled={!!sending}
                        aria-label="Recipient email"
                    />
                </div>
                <div className="flex gap-2 shrink-0">
                    <button onClick={() => send('smtp')} disabled={!!sending} className={toolbarButtonClass}>
                        {sending === 'smtp' ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                        Send SMTP test
                    </button>
                    <button
                        onClick={() => send('booking')}
                        disabled={!!sending}
                        className="inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap text-white bg-[var(--accent)] hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {sending === 'booking' ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />}
                        Send booking template
                    </button>
                </div>
            </div>

            {result && (
                <div className={cn(
                    'mt-3 rounded-lg border p-3',
                    result.ok
                        ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900/40 dark:bg-emerald-900/10'
                        : 'border-rose-200 bg-rose-50 dark:border-rose-900/40 dark:bg-rose-900/10'
                )}>
                    <div className="flex items-center gap-2 mb-2">
                        {result.ok
                            ? <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400" />
                            : <XCircle size={16} className="text-rose-600 dark:text-rose-400" />}
                        <p className={cn('text-[13px] font-semibold', result.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300')}>
                            {KIND_LABEL[result.kind]} {result.ok ? 'sent' : 'failed'} &middot; {result.to}
                        </p>
                    </div>
                    {resultEntries.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-slate-200 dark:bg-gray-700 border border-slate-200 dark:border-gray-700 rounded-lg overflow-hidden">
                            {resultEntries.map(([key, value]) => (
                                <div key={key} className="bg-white dark:bg-gray-900 px-3 py-2 min-w-0">
                                    <p className="text-[10px] font-semibold tracking-[0.08em] uppercase text-slate-400 dark:text-slate-500 mb-0.5">{key}</p>
                                    <p className="text-[12.5px] font-medium text-gray-900 dark:text-gray-100 break-words">
                                        {typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value ?? '-')}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-[12.5px] text-slate-600 dark:text-slate-300 break-words">
                            {typeof result.data === 'string' && result.data ? result.data : 'No details returned.'}
                        </p>
                    )}
                </div>
            )}
        </SectionCard>
    );
};
