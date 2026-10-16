import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { fetchPaymentHealthApi } from '@/features/payments/store/api';
import { apiErrorMessage } from '@/utils/serviceApi';
import { Skeleton } from '@/components/common/Skeleton';
import { dateFormatTo } from '@/utils/date';
import { cn } from '@/utils/cn';
import { SectionCard, toolbarButtonClass } from './SectionCard';

const formatValue = (value: unknown) => {
    if (value === null || value === undefined || value === '') return '-';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
};

export const PaymentHealthSection = () => {
    const [health, setHealth] = useState<Record<string, unknown> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [checkedAt, setCheckedAt] = useState<Date | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            setHealth(await fetchPaymentHealthApi());
        } catch (e) {
            setHealth(null);
            setError(apiErrorMessage(e, 'Payment service is unreachable'));
        } finally {
            setCheckedAt(new Date());
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const status = String(health?.status ?? '').toUpperCase();
    const isUp = status === 'UP';
    const entries = health ? Object.entries(health) : [];

    return (
        <SectionCard
            title="Payment service health"
            description="GET /admin/health on the payment service."
            actions={
                <button onClick={load} disabled={loading} className={toolbarButtonClass}>
                    <RefreshCw size={14} className={loading ? 'animate-spin' : undefined} />
                    Refresh
                </button>
            }
        >
            {loading && !health && !error ? (
                <div className="space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-20 w-full" />
                </div>
            ) : error ? (
                <div className="flex items-start gap-3 p-3 rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-900/40 dark:bg-rose-900/10">
                    <XCircle size={20} className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-rose-700 dark:text-rose-300">Payment service unreachable</p>
                        <p className="text-[12.5px] text-rose-600/90 dark:text-rose-400/90 break-words">{error}</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-3">
                    <div className={cn(
                        'flex items-center gap-3 p-3 rounded-lg border',
                        isUp
                            ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900/40 dark:bg-emerald-900/10'
                            : 'border-orange-200 bg-orange-50 dark:border-orange-900/40 dark:bg-orange-900/10'
                    )}>
                        {isUp
                            ? <CheckCircle2 size={22} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                            : <AlertTriangle size={22} className="text-orange-600 dark:text-orange-400 shrink-0" />}
                        <div className="min-w-0">
                            <p className={cn('text-[15px] font-bold', isUp ? 'text-emerald-700 dark:text-emerald-300' : 'text-orange-700 dark:text-orange-300')}>
                                {status || 'UNKNOWN'}
                            </p>
                            <p className="text-[12.5px] text-slate-500 dark:text-slate-400 truncate">
                                {formatValue(health?.service ?? health?.serviceName ?? 'payment-service')}
                            </p>
                        </div>
                    </div>

                    {entries.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-slate-200 dark:bg-gray-700 border border-slate-200 dark:border-gray-700 rounded-lg overflow-hidden">
                            {entries.map(([key, value]) => (
                                <div key={key} className="bg-white dark:bg-gray-900 px-3 py-2 min-w-0">
                                    <p className="text-[10px] font-semibold tracking-[0.08em] uppercase text-slate-400 dark:text-slate-500 mb-0.5">{key}</p>
                                    <p className="text-[13px] font-semibold text-gray-900 dark:text-gray-100 break-words">{formatValue(value)}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
            {checkedAt && (
                <p className="mt-2 text-[11.5px] text-slate-400">Last checked {dateFormatTo(checkedAt, 'dd MMM yyyy, hh:mm:ss a')}</p>
            )}
        </SectionCard>
    );
};
