/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { AlertTriangle, X } from 'lucide-react';

export interface StarterErrorNotice {
  readonly id: string;
  readonly title: string;
  readonly detail?: string;
}

export interface AsyncErrorToastHostProps {
  readonly notices: readonly StarterErrorNotice[];
  readonly onDismissNotice: (id: string) => void;
  readonly onOpenDiagnostics?: () => void;
}

export function AsyncErrorToastHost({
  notices,
  onDismissNotice,
  onOpenDiagnostics,
}: AsyncErrorToastHostProps) {
  if (notices.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-40 space-y-2 max-w-sm"
      aria-label="System notifications"
    >
      {notices.map((notice) => (
        <div
          key={notice.id}
          role="alert"
          className="rounded-lg border border-amber-300 bg-white p-3 shadow-lg text-xs space-y-1"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 font-semibold text-gray-900">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              <span>{notice.title}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismissNotice(notice.id)}
              aria-label="Dismiss notification"
              className="p-0.5 text-gray-500 hover:text-gray-800"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          {notice.detail ? <p className="text-gray-600">{notice.detail}</p> : null}
          {onOpenDiagnostics ? (
            <button
              type="button"
              onClick={onOpenDiagnostics}
              className="text-blue-700 underline text-[11px]"
            >
              Open Diagnostics
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}
