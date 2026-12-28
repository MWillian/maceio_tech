import { AlertCircle } from 'lucide-react';

interface ApiErrorAlertProps {
  messages: string[];
}

export function ApiErrorAlert({ messages }: ApiErrorAlertProps) {
  if (messages.length === 0) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
      <ul className="space-y-1">
        {messages.map((message, index) => (
          <li key={`${index}-${message}`}>{message}</li>
        ))}
      </ul>
    </div>
  );
}
