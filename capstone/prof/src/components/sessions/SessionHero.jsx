import React from 'react';
import SessionStatsBox from './SessionStatsBox';
import { useApp } from '../../store/appContext';
import { formatDateTime } from '../../utils/time';

export default function SessionHero({ totalSessions }) {
  const { currentStatus, sessions, device, now } = useApp();
  const count = typeof totalSessions === 'number' ? totalSessions : sessions.length;
  const latest = sessions
    .slice()
    .filter((session) => session.decision === 'allowed')
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
  const latestLabel = latest ? `Last connection: ${formatDateTime(latest.timestamp, now)}` : 'No connections yet';

  return (
    <section className="relative overflow-hidden rounded-xl bg-surface-container p-space-xl shadow-md">
      {/* Decorative Glow */}
      <div className="absolute -right-16 -top-16 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      {/* Content Wrapper */}
      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg">
        {/* Left Column */}
        <div className="flex flex-col gap-space-xs max-w-2xl">
          {/* Eyebrow Row */}
          <div className="flex items-center gap-space-sm select-none">
            <span className="text-label-caps uppercase tracking-wider text-primary bg-primary/10 px-space-sm py-0.5 rounded-full font-semibold">
              Session Log
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary shrink-0" />
            <span className="text-code-sm text-on-surface-variant font-code">
              Computer: {device?.name || 'Elena-Computer'}
            </span>
          </div>

          {/* H1 */}
          <h1 className="text-display-lg text-on-surface tracking-tight font-semibold mt-1">
            My Remote Session History
          </h1>

          {/* Subtitle Description */}
          <p className="text-body-default text-on-surface-variant leading-relaxed mt-1">
            Every remote support session on your computer, newest first: who connected, when, and for how long.
          </p>
        </div>

        {/* Right Stats Box */}
        <SessionStatsBox
          count={count}
          status={currentStatus.label}
          isAmber={currentStatus.isAmber}
          latestLabel={latestLabel}
        />
      </div>
    </section>
  );
}
