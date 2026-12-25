import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BRAND } from '@/config/brand';
import {
    AlertTriangle,
    Ban,
    Calendar,
    CheckCircle2,
    Clock,
    Hourglass,
    IndianRupee,
    Layers,
    MapPin,
    RefreshCw,
    Sparkles,
    Ticket,
    Image,
    Store,
    Headset,
    History,
    TrendingUp,
    XCircle,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { dateInputToIso } from '@/utils/serviceApi';
import { cn } from '@/utils/cn';
import { getBookingMetrics } from '../../../store/actions';
import { StatCard } from './StatCard';

type MetricsRange = 'all' | 'last30' | 'month';

const RANGES: { id: MetricsRange; label: string }[] = [
    { id: 'all', label: 'All time' },
    { id: 'last30', label: 'Last 30 days' },
    { id: 'month', label: 'This month' },
];

const toDateInput = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** `from`/`to` (ISO local date-times) for the metrics endpoint; both undefined means all time. */
const rangeBounds = (range: MetricsRange): { from?: string; to?: string } => {
    if (range === 'all') return {};
    const today = new Date();
    const start = range === 'last30'
        ? new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29)
        : new Date(today.getFullYear(), today.getMonth(), 1);
    return { from: dateInputToIso(toDateInput(start)), to: dateInputToIso(toDateInput(today), true) };
};

const formatCount = (n: number) => n.toLocaleString();
const formatMoney = (n: number) => `₹${Math.round(n).toLocaleString()}`;

const quickActions = [
    { label: 'Experiences', path: '/admin/experience', icon: Sparkles },
    { label: 'Categories', path: '/admin/category', icon: Layers },
    { label: 'Locations', path: '/admin/locations', icon: MapPin },
    { label: 'Time Slots', path: '/admin/slots', icon: Clock },
    { label: 'Promotions', path: '/admin/promotions', icon: Ticket },
    { label: 'Media', path: '/admin/images', icon: Image },
    { label: 'Vendors', path: '/admin/vendors', icon: Store },
    { label: 'Helpdesk', path: '/admin/helpdesk', icon: Headset },
];

const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
};

const Dashboard = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const user = useAppSelector((state) => state.auth.user);
    const firstName = (user?.name || 'Admin').split(' ')[0];
    const { metrics, loading, error } = useAppSelector((state) => state.dashboard);
    const [range, setRange] = useState<MetricsRange>('all');

    const loadMetrics = useCallback(() => {
        const { from, to } = rangeBounds(range);
        dispatch(getBookingMetrics(from, to));
    }, [dispatch, range]);

    useEffect(() => {
        loadMetrics();
    }, [loadMetrics]);

    const rangeLabel = RANGES.find(r => r.id === range)?.label ?? '';
    const show = (value: number | undefined, format: (n: number) => string = formatCount) =>
        metrics && value != null ? format(value) : '—';

    const primaryStats = [
        { label: 'Bookings', value: show(metrics?.total), delta: rangeLabel, icon: Calendar },
        { label: 'Confirmed', value: show(metrics?.confirmed), delta: rangeLabel, icon: CheckCircle2 },
        {
            label: 'Conversion rate',
            value: show(metrics?.conversionRatePercent, (n) => `${n.toFixed(1)}%`),
            delta: 'Confirmed / total',
            icon: TrendingUp,
        },
        {
            label: 'Avg. booking value',
            value: show(metrics?.averageConfirmedBookingValue, formatMoney),
            delta: 'Confirmed bookings',
            icon: IndianRupee,
        },
    ];
    const statusStats = [
        { label: 'Pending', value: show(metrics?.pending), delta: 'Awaiting payment', icon: Hourglass },
        { label: 'Failed', value: show(metrics?.failed), delta: 'Payment failed', icon: XCircle },
        { label: 'Cancelled', value: show(metrics?.cancelled), delta: rangeLabel, icon: Ban },
    ];

    return (
        <div className='space-y-6'>
            <div>
                <p className='text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400'>
                    {greeting()}
                </p>
                <h1 className='text-3xl font-bold text-gray-900 dark:text-white mt-1'>{firstName} 👋</h1>
                <p className='text-sm text-slate-500 dark:text-slate-400 mt-1'>
                    Here's what's happening with {BRAND.name} today.
                </p>
            </div>

            <section className='space-y-3'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                    <h2 className='text-lg font-semibold text-gray-900 dark:text-white'>Bookings overview</h2>
                    <div className='inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-gray-700 dark:bg-gray-900' role='group' aria-label='Metrics range'>
                        {RANGES.map((r) => (
                            <button
                                key={r.id}
                                type='button'
                                onClick={() => setRange(r.id)}
                                aria-pressed={range === r.id}
                                className={cn(
                                    'px-3 py-1 text-[12.5px] font-medium rounded-md transition-colors',
                                    range === r.id
                                        ? 'bg-[var(--accent-light)] text-[var(--accent)]'
                                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                                )}
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>
                </div>

                {error && !loading && (
                    <div className='flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-900/20 dark:text-rose-300'>
                        <span className='inline-flex items-center gap-2'>
                            <AlertTriangle size={16} className='shrink-0' />
                            {error}
                        </span>
                        <button
                            type='button'
                            onClick={loadMetrics}
                            className='inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[12.5px] font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/40 dark:bg-gray-900 dark:text-rose-300'
                        >
                            <RefreshCw size={13} />
                            Retry
                        </button>
                    </div>
                )}

                <div className='grid grid-cols-2 lg:grid-cols-4 gap-3'>
                    {primaryStats.map((s, i) => (
                        <StatCard key={s.label} {...s} primary={i === 0} loading={loading} />
                    ))}
                </div>
                <div className='grid grid-cols-3 gap-3'>
                    {statusStats.map((s) => (
                        <StatCard key={s.label} {...s} loading={loading} />
                    ))}
                </div>
            </section>

            <section>
                <h2 className='text-lg font-semibold text-gray-900 dark:text-white mb-2'>Quick actions</h2>
                <div className='grid grid-cols-4 lg:grid-cols-8 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-xl py-3 px-1'>
                    {quickActions.map((a) => (
                        <button
                            key={a.path}
                            type='button'
                            onClick={() => navigate(a.path)}
                            aria-label={`Open ${a.label}`}
                            className='flex flex-col items-center py-2 cursor-pointer rounded-lg transition-opacity hover:opacity-70'
                        >
                            <span className='w-12 h-12 rounded-xl bg-accent-light dark:bg-accent/20 flex items-center justify-center mb-1.5'>
                                <a.icon size={22} className='text-accent' />
                            </span>
                            <span className='text-xs text-slate-600 dark:text-slate-300 truncate max-w-full px-1'>
                                {a.label}
                            </span>
                        </button>
                    ))}
                </div>
            </section>

            <section>
                <h2 className='text-lg font-semibold text-gray-900 dark:text-white mb-2'>Recent activity</h2>
                <div className='bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-xl py-10 px-4 flex flex-col items-center text-center'>
                    <span className='w-12 h-12 rounded-full bg-slate-100 dark:bg-gray-800 flex items-center justify-center mb-3'>
                        <History size={22} className='text-slate-400' />
                    </span>
                    <p className='font-semibold text-gray-900 dark:text-white'>No recent activity</p>
                    <p className='text-sm text-slate-500 dark:text-slate-400 mt-1'>
                        Bookings and changes will show up here.
                    </p>
                </div>
            </section>
        </div>
    );
};

export default Dashboard;
