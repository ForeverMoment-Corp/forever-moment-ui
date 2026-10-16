import { useEffect, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { dateInputToIso } from '@/utils/serviceApi';
import {
    ResetButton,
    StatusChips,
    ToolbarField,
    ToolbarInput,
    ToolbarRow,
} from '@/features/bookings/components/ListToolbar';
import { PAYMENT_STATUSES, hasPaymentFilters, type PaymentFilters, type PaymentStatus } from '../../../store/api';
import { DEFAULT_PAYMENT_FILTERS } from '../../../store/reducer';

const STATUS_OPTIONS = PAYMENT_STATUSES.map(s => ({ value: s, label: s.charAt(0) + s.slice(1).toLowerCase() }));

const dateInputValue = (iso?: string) => (iso ? iso.slice(0, 10) : '');

interface TextDraft {
    provider: string;
    bookingId: string;
    currency: string;
    minAmount: string;
    maxAmount: string;
}

const draftFrom = (f: PaymentFilters): TextDraft => ({
    provider: f.provider ?? '',
    bookingId: f.bookingId ?? '',
    currency: f.currency ?? '',
    minAmount: f.minAmount != null ? String(f.minAmount) : '',
    maxAmount: f.maxAmount != null ? String(f.maxAmount) : '',
});

const toAmount = (value: string) => {
    if (value.trim() === '') return undefined;
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? n : undefined;
};

/**
 * Server-side filters for GET /admin/payments/filter. Chips and dates apply immediately;
 * text and amount fields apply on Enter or when the field loses focus.
 */
export const PaymentsToolbar = ({
    filters,
    onChange,
}: {
    filters: PaymentFilters;
    onChange: (filters: PaymentFilters) => void;
}) => {
    const [draft, setDraft] = useState<TextDraft>(() => draftFrom(filters));

    // Keep the inputs in sync when filters change from outside (reset, clear filters)
    useEffect(() => {
        setDraft(draftFrom(filters));
    }, [filters]);

    const apply = (patch: Partial<PaymentFilters>) => onChange({ ...filters, ...patch, page: 0 });

    const commitText = () => {
        const next: Partial<PaymentFilters> = {
            provider: draft.provider.trim() || undefined,
            bookingId: draft.bookingId.trim() || undefined,
            currency: draft.currency.trim().toUpperCase() || undefined,
            minAmount: toAmount(draft.minAmount),
            maxAmount: toAmount(draft.maxAmount),
        };
        const changed = (Object.keys(next) as (keyof PaymentFilters)[]).some(k => next[k] !== filters[k]);
        if (changed) apply(next);
    };

    const textProps = (key: keyof TextDraft) => ({
        value: draft[key],
        onChange: (e: ChangeEvent<HTMLInputElement>) => setDraft(d => ({ ...d, [key]: e.target.value })),
        onBlur: commitText,
        onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') commitText();
        },
    });

    return (
        <ToolbarRow>
            <ToolbarField label="Status">
                <StatusChips<PaymentStatus>
                    options={STATUS_OPTIONS}
                    selected={(filters.status || []) as PaymentStatus[]}
                    onChange={(status) => apply({ status })}
                />
            </ToolbarField>
            <ToolbarField label="Booking ID" className="w-[170px]">
                <ToolbarInput placeholder="Exact booking id" {...textProps('bookingId')} />
            </ToolbarField>
            <ToolbarField label="Provider" className="w-[120px]">
                <ToolbarInput placeholder="e.g. STRIPE" {...textProps('provider')} />
            </ToolbarField>
            <ToolbarField label="Currency" className="w-[90px]">
                <ToolbarInput placeholder="INR" maxLength={3} {...textProps('currency')} />
            </ToolbarField>
            <ToolbarField label="From" className="w-[145px]">
                <ToolbarInput
                    type="date"
                    value={dateInputValue(filters.from)}
                    max={dateInputValue(filters.to) || undefined}
                    onChange={(e) => apply({ from: dateInputToIso(e.target.value) })}
                />
            </ToolbarField>
            <ToolbarField label="To" className="w-[145px]">
                <ToolbarInput
                    type="date"
                    value={dateInputValue(filters.to)}
                    min={dateInputValue(filters.from) || undefined}
                    onChange={(e) => apply({ to: dateInputToIso(e.target.value, true) })}
                />
            </ToolbarField>
            <ToolbarField label="Min amount" className="w-[105px]">
                <ToolbarInput type="number" min={0} inputMode="decimal" placeholder="0" {...textProps('minAmount')} />
            </ToolbarField>
            <ToolbarField label="Max amount" className="w-[105px]">
                <ToolbarInput type="number" min={0} inputMode="decimal" placeholder="Any" {...textProps('maxAmount')} />
            </ToolbarField>
            <div className="ml-auto">
                <ResetButton
                    disabled={!hasPaymentFilters(filters)}
                    onClick={() => onChange(DEFAULT_PAYMENT_FILTERS)}
                />
            </div>
        </ToolbarRow>
    );
};
