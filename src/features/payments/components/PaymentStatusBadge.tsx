import { StatusBadge } from '@/components/common/StatusBadge';
import { paymentStatusVariant } from '../utils';

export const PaymentStatusBadge = ({ status, className }: { status?: string | null; className?: string }) => (
    <StatusBadge status={status || 'UNKNOWN'} variant={paymentStatusVariant(status)} className={className} />
);
