import type { ServiceRequestStatusValue } from '../types/enums';
import { STATUS_BADGE_CLASSES, STATUS_LABELS } from '../utils/serviceRequestLabels';

interface ServiceRequestStatusBadgeProps {
  status: ServiceRequestStatusValue;
}

export function ServiceRequestStatusBadge({ status }: ServiceRequestStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE_CLASSES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
