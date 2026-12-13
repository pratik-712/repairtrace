import React from 'react';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

export default function StatusBadge({ status, recurrenceCount = 0 }) {
  if (status === 'Recurring') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-400">
        <AlertTriangle className="h-3 w-3" />
        Recurring ({recurrenceCount}x)
      </span>
    );
  }

  if (status === 'Repaired') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
        <CheckCircle2 className="h-3 w-3" />
        Repaired
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
      <Clock className="h-3 w-3" />
      Open
    </span>
  );
}
