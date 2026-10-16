import { StatusBadge } from '@/components/common/StatusBadge';
import { bookingStatusVariant } from '../utils';

export const BookingStatusBadge = ({ status, className }: { status?: string | null; className?: string }) => (
    <StatusBadge status={status || 'UNKNOWN'} variant={bookingStatusVariant(status)} className={className} />
);
