import React from 'react';

export default function SessionStatsBox({ count = 4, status = "No active session", isAmber = false, latestLabel = 'No connections yet' }) {
  const activeAmber = isAmber || status === "Session in progress";
  const countLabel = `${count} ${count === 1 ? 'session' : 'sessions'}`;

  return (
    <div className="flex items-center gap-space-lg bg-surface-container-low px-space-lg py-space-md rounded-lg shadow-sm select-none shrink-0">
      {/* Block 1: Total Sessions */}
      <div className="flex flex-col">
        <span className="text-label-caps text-on-surface-variant uppercase font-semibold tracking-wider">
          Total Sessions
        </span>
        <span className="text-headline-md text-on-surface font-semibold mt-0.5">
          {countLabel}
        </span>
        <span className="text-body-sm text-on-surface-variant mt-1">
          {latestLabel}
        </span>
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-surface-container-high" />

      {/* Block 2: Current Status */}
      <div className="flex flex-col">
        <span className="text-label-caps text-on-surface-variant uppercase font-semibold tracking-wider">
          Current Status
        </span>
        <div
          className={`flex items-center gap-1.5 text-code-sm font-code font-semibold mt-0.5 ${
            activeAmber ? 'text-warning' : 'text-tertiary'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              activeAmber ? 'bg-warning animate-pulse' : 'bg-tertiary'
            }`}
          />
          <span>{status}</span>
        </div>
      </div>
    </div>
  );
}
