import React, { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import {
    fetchIncomingOutboxApi,
    fetchOutgoingOutboxApi,
    type OutboxEvent,
} from '@/features/payments/store/api';
import { apiErrorMessage, type PageResult } from '@/utils/serviceApi';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Skeleton } from '@/components/common/Skeleton';
import { dateFormatTo } from '@/utils/date';
import { cn } from '@/utils/cn';
import { SectionCard, toolbarButtonClass } from './SectionCard';

type OutboxDirection = 'outgoing' | 'incoming';

const DIRECTIONS: { id: OutboxDirection; label: string }[] = [
    { id: 'outgoing', label: 'Outgoing events' },
    { id: 'incoming', label: 'Incoming events' },
];

// Status is a free string on the backend; these are the common values
const STATUS_OPTIONS = ['', 'PENDING', 'PROCESSED', 'SENT', 'FAILED'];

const PAGE_SIZE = 20;

const statusVariant = (status?: string | null): 'success' | 'error' | 'warning' | 'neutral' => {
    const s = String(status || '').toUpperCase();
    if (['PROCESSED', 'SENT', 'PUBLISHED', 'COMPLETED', 'SUCCESS'].includes(s)) return 'success';
    if (['FAILED', 'ERROR', 'DEAD'].includes(s)) return 'error';
    if (['PENDING', 'NEW', 'RETRY', 'PROCESSING'].includes(s)) return 'warning';
    return 'neutral';
};

/** Payloads are usually JSON strings; pretty-print when they parse. */
const prettyPayload = (payload: unknown) => {
    if (payload === null || payload === undefined || payload === '') return 'No payload';
    if (typeof payload !== 'string') return JSON.stringify(payload, null, 2);
    try {
        return JSON.stringify(JSON.parse(payload), null, 2);
    } catch {
        return payload;
    }
};

const formatDateTime = (date?: string | null) => (date ? dateFormatTo(date, 'dd MMM yyyy, hh:mm a') : '-');

const EMPTY_PAGE: PageResult<OutboxEvent> = { content: [], page: 0, size: PAGE_SIZE, totalPages: 0, totalElements: 0 };

const HEADERS = ['', 'ID', 'Booking', 'Event type', 'Producer', 'Status', 'Retries', 'Created'];

export const OutboxSection = () => {
    const [direction, setDirection] = useState<OutboxDirection>('outgoing');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(0);
    const [result, setResult] = useState<PageResult<OutboxEvent>>(EMPTY_PAGE);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expandedId, setExpandedId] = useState<number | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const fetcher = direction === 'outgoing' ? fetchOutgoingOutboxApi : fetchIncomingOutboxApi;
            setResult(await fetcher(status || undefined, page, PAGE_SIZE));
        } catch (e) {
            setResult(EMPTY_PAGE);
            setError(apiErrorMessage(e, 'Failed to load outbox events'));
        } finally {
            setLoading(false);
        }
    }, [direction, status, page]);

    useEffect(() => {
        load();
    }, [load]);

    const changeDirection = (next: OutboxDirection) => {
        setDirection(next);
        setPage(0);
        setExpandedId(null);
    };

    const changeStatus = (next: string) => {
        setStatus(next);
        setPage(0);
        setExpandedId(null);
    };

    const rows = result.content;
    const canPrev = page > 0;
    const canNext = page + 1 < result.totalPages;

    return (
        <SectionCard
            title="Payment outbox"
            description="Events the payment service publishes (outgoing) and consumes (incoming). Click a row to view its payload."
            actions={
                <button onClick={load} disabled={loading} className={toolbarButtonClass}>
                    <RefreshCw size={14} className={loading ? 'animate-spin' : undefined} />
                    Refresh
                </button>
            }
        >
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
                <div className="inline-flex items-center p-0.5 rounded-lg border border-slate-200 bg-white dark:border-gray-700 dark:bg-gray-900">
                    {DIRECTIONS.map(d => (
                        <button
                            key={d.id}
                            onClick={() => changeDirection(d.id)}
                            className={cn(
                                'px-3 py-1 rounded-md text-[13px] font-medium transition-all',
                                direction === d.id
                                    ? 'bg-[var(--accent-light)] text-[var(--accent)]'
                                    : 'text-slate-600 dark:text-slate-300 hover:text-[var(--accent)]'
                            )}
                        >
                            {d.label}
                        </button>
                    ))}
                </div>
                <label className="flex items-center gap-2 text-[13px] text-slate-500 dark:text-slate-400 sm:ml-auto">
                    Status
                    <select
                        value={status}
                        onChange={(e) => changeStatus(e.target.value)}
                        className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[13px] text-slate-700 dark:border-gray-700 dark:bg-gray-900 dark:text-slate-300 focus:outline-none focus:border-[var(--accent)] focus:ring-[3px] focus:ring-[var(--accent-ring)]"
                    >
                        {STATUS_OPTIONS.map(s => <option key={s || 'all'} value={s}>{s || 'All'}</option>)}
                    </select>
                </label>
            </div>

            <div className="border border-slate-200 dark:border-gray-800 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-[12.5px]">
                        <thead className="bg-slate-50 dark:bg-gray-800/50 text-[10.5px] uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            <tr>
                                {HEADERS.map((h, i) => <th key={i} className="px-3 py-2 font-semibold whitespace-nowrap">{h}</th>)}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                            {loading && rows.length === 0 ? (
                                Array.from({ length: 4 }).map((_, i) => (
                                    <tr key={`sk-${i}`}>
                                        <td colSpan={HEADERS.length} className="px-3 py-2"><Skeleton className="h-5 w-full" /></td>
                                    </tr>
                                ))
                            ) : error ? (
                                <tr>
                                    <td colSpan={HEADERS.length} className="px-3 py-8 text-center text-rose-600 dark:text-rose-400">{error}</td>
                                </tr>
                            ) : rows.length === 0 ? (
                                <tr>
                                    <td colSpan={HEADERS.length} className="px-3 py-8 text-center text-slate-400">No {direction} events{status ? ` with status ${status}` : ''}</td>
                                </tr>
                            ) : (
                                rows.map(ev => {
                                    const expanded = expandedId === ev.id;
                                    return (
                                        <React.Fragment key={ev.id}>
                                            <tr
                                                onClick={() => setExpandedId(expanded ? null : ev.id)}
                                                className={cn(
                                                    'cursor-pointer transition-colors text-slate-600 dark:text-slate-300',
                                                    expanded ? 'bg-[var(--accent-light)]' : 'hover:bg-slate-50 dark:hover:bg-gray-800/40',
                                                    loading && 'opacity-60'
                                                )}
                                            >
                                                <td className="pl-3 py-2 w-6">
                                                    <ChevronDown size={14} className={cn('text-slate-400 transition-transform', !expanded && '-rotate-90')} />
                                                </td>
                                                <td className="px-3 py-2 font-semibold text-slate-800 dark:text-slate-100">#{ev.id}</td>
                                                <td className="px-3 py-2 font-mono text-[12px] whitespace-nowrap">{ev.bookingId || '-'}</td>
                                                <td className="px-3 py-2 whitespace-nowrap">{ev.eventType || '-'}</td>
                                                <td className="px-3 py-2 whitespace-nowrap">{ev.producer || '-'}</td>
                                                <td className="px-3 py-2">
                                                    <StatusBadge status={ev.status || '-'} variant={statusVariant(ev.status)} />
                                                </td>
                                                <td className="px-3 py-2 text-center">{ev.retryCount ?? 0}</td>
                                                <td className="px-3 py-2 whitespace-nowrap">{formatDateTime(ev.createdAt)}</td>
                                            </tr>
                                            {expanded && (
                                                <tr>
                                                    <td colSpan={HEADERS.length} className="px-3 py-3 bg-slate-50 dark:bg-gray-900/60">
                                                        <div className="flex flex-wrap gap-x-4 gap-y-1 mb-2 text-[11.5px] text-slate-500 dark:text-slate-400">
                                                            {ev.eventId && <span>Event ID: <span className="font-mono">{ev.eventId}</span></span>}
                                                            {ev.version != null && <span>Version: {ev.version}</span>}
                                                            {ev.updatedAt && <span>Updated: {formatDateTime(ev.updatedAt)}</span>}
                                                        </div>
                                                        <pre className="max-h-80 overflow-auto rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-3 text-[12px] leading-relaxed font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-all">
                                                            {prettyPayload(ev.payload)}
                                                        </pre>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex items-center justify-between px-3 py-1.5 text-[12px] border-t border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-800/50 text-slate-500 dark:text-slate-400">
                    <span>
                        {result.totalElements} event{result.totalElements === 1 ? '' : 's'}
                        {result.totalPages > 0 && <> &middot; page {page + 1} of {result.totalPages}</>}
                    </span>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => { setPage(p => p - 1); setExpandedId(null); }}
                            disabled={!canPrev || loading}
                            className="w-7 h-7 rounded-md border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Previous page"
                        >
                            <ChevronLeft size={14} />
                        </button>
                        <button
                            onClick={() => { setPage(p => p + 1); setExpandedId(null); }}
                            disabled={!canNext || loading}
                            className="w-7 h-7 rounded-md border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Next page"
                        >
                            <ChevronRight size={14} />
                        </button>
                    </div>
                </div>
            </div>
        </SectionCard>
    );
};
