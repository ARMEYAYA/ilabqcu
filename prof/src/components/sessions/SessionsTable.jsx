import React from 'react';
import SessionRow from './SessionRow';

export default function SessionsTable({ sessions, totalCount = 4 }) {
  const emptyMessage =
    totalCount === 0
      ? 'No remote sessions yet.'
      : 'No sessions match your filters.';

  return (
    <div className="overflow-x-auto rounded-lg bg-surface-container-lowest shadow-sm">
      <table className="w-full text-left border-collapse">
        {/* Table Header */}
        <thead>
          <tr className="bg-surface-container-lowest sticky top-0 table-head-shadow select-none">
            <th className="py-space-md px-space-lg text-label-caps text-on-surface-variant uppercase font-semibold">
              Date & Time
            </th>
            <th className="py-space-md px-space-lg text-label-caps text-on-surface-variant uppercase font-semibold">
              Who Connected
            </th>
            <th className="py-space-md px-space-lg text-label-caps text-on-surface-variant uppercase font-semibold">
              Description
            </th>
            <th className="py-space-md px-space-lg text-label-caps text-on-surface-variant uppercase font-semibold">
              Duration
            </th>
            <th className="py-space-md px-space-lg text-label-caps text-on-surface-variant uppercase font-semibold">
              Your Decision
            </th>
            <th className="py-space-md px-space-lg text-label-caps text-on-surface-variant uppercase font-semibold text-left">
              Authorization
            </th>
          </tr>
        </thead>

        {/* Table Body */}
        <tbody className="divide-y divide-surface-container/40 text-body-default">
          {sessions.length > 0 ? (
            sessions.map((session) => (
              <SessionRow key={session.id} session={session} />
            ))
          ) : (
            <tr>
              <td
                colSpan={6}
                className="text-body-default text-on-surface-variant text-center py-space-xl"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
