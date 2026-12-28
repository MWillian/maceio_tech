import { Clock } from 'lucide-react';
import type { ServiceRequestHistoryItem } from '../services/serviceRequestService';
import { formatDateTime } from '../utils/serviceRequestLabels';
import { ServiceRequestStatusBadge } from './ServiceRequestStatusBadge';

interface ServiceRequestTimelineProps {
  items: ServiceRequestHistoryItem[];
}

export function ServiceRequestTimeline({ items }: ServiceRequestTimelineProps) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-slate-500">Nenhum evento registrado na linha do tempo ainda.</p>
    );
  }

  return (
    <ol className="space-y-4">
      {items.map((entry, index) => (
        <li
          key={`${entry.createdAt}-${entry.status}-${index}`}
          className="relative border-l-2 border-slate-200 pl-4"
        >
          <span className="absolute top-1.5 -left-[5px] h-2 w-2 rounded-full bg-blue-600" />
          <div className="flex flex-wrap items-center gap-2">
            <ServiceRequestStatusBadge status={entry.status} />
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              {formatDateTime(entry.createdAt)}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-slate-700">{entry.description}</p>
        </li>
      ))}
    </ol>
  );
}
