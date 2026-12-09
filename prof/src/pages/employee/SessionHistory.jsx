import React, { useState, useMemo } from 'react';
import SessionHero from '../../components/sessions/SessionHero';
import TransparencyBanner from '../../components/sessions/TransparencyBanner';
import SessionsPanel from '../../components/sessions/SessionsPanel';
import PrivacyStandardsCard from '../../components/sessions/PrivacyStandardsCard';
import { useApp } from '../../store/appContext';
import { formatDateTime, formatDuration, formatClock } from '../../utils/time';
import { ROLE_LABELS, DECISION_LABELS } from '../../utils/copy';

export default function SessionHistory() {
  const { sessions, now, notify } = useApp();
  const [query, setQuery] = useState('');
  const [decisionFilter, setDecisionFilter] = useState(null);
  const [dateFilter, setDateFilter] = useState('all'); // 'all' | 'today' | '7days' | '30days'

  const handleResetFilters = () => {
    setQuery('');
    setDecisionFilter(null);
    setDateFilter('all');
  };

  const handleExport = () => {
    if (filteredSessions.length === 0) return;
    const escapeCsv = (value) => {
      const text = String(value ?? '');
      const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = [
      ['Date', 'Time', 'Who connected', 'Role', 'Description', 'Duration', 'Decision', 'Authorization'],
      ...filteredSessions.map((session) => [
        new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(session.timestamp)),
        formatClock(session.timestamp),
        session.name,
        ROLE_LABELS[session.role.toLowerCase()] || session.role,
        session.description || '-',
        session.decision === 'allowed'
          ? formatDuration(session.isActive
              ? Math.max(0, Math.floor((now.getTime() - new Date(session.timestamp).getTime()) / 60000))
              : session.endAt
              ? Math.max(0, Math.ceil((new Date(session.endAt).getTime() - new Date(session.timestamp).getTime()) / 60000))
              : session.durationMinutes || 0)
          : '-',
        DECISION_LABELS[session.decision || 'allowed'],
        session.decision !== 'allowed'
          ? '-'
          : session.viaWindow
          ? `Started under your permission window until ${formatClock(session.windowEndAt)}.`
          : session.role.toLowerCase() === 'technician'
          ? 'An IT Admin approved the request and you allowed the session.'
          : 'You allowed this session.',
      ]),
    ];
    const blob = new Blob([rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `my-remote-session-history-${now.toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify({
      toast: `History exported (${filteredSessions.length} sessions).`,
      announce: `History exported (${filteredSessions.length} sessions).`,
      notice: {
        type: 'session',
        title: 'Remote session history exported',
        text: `${filteredSessions.length} sessions exported to CSV.`,
      },
    });
  };

  // Filtered session list satisfying search, decision, and date together
  const filteredSessions = useMemo(() => {
    const trimmedQuery = query.trim().toLowerCase();

    return sessions.filter((session) => {
      // 1. Decision filter check
      if (decisionFilter && session.decision !== decisionFilter) {
        return false;
      }

      // 2. Date filter check using ISO timestamp
      if (dateFilter && dateFilter !== 'all') {
        const sessionMs = new Date(session.timestamp).getTime();
        const todayStart = new Date(now);
        todayStart.setHours(0, 0, 0, 0);
        const diffDays = (now.getTime() - sessionMs) / (1000 * 60 * 60 * 24);

        if (dateFilter === 'today') {
          if (sessionMs < todayStart.getTime() || sessionMs > now.getTime()) {
            return false;
          }
        } else if (dateFilter === '7days') {
          if (diffDays > 7) {
            return false;
          }
        } else if (dateFilter === '30days') {
          if (diffDays > 30) {
            return false;
          }
        }
      }

      // 3. Query search check across combined row text
      if (trimmedQuery) {
        const combinedText = [
          formatDateTime(session.timestamp, now),
          session.name,
          session.role,
          session.description,
          DECISION_LABELS[session.decision || 'allowed'],
          session.isActive ? 'In progress' : formatDuration(session.durationMinutes),
          session.auth,
        ]
          .join(' ')
          .toLowerCase();

        if (!combinedText.includes(trimmedQuery)) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [sessions, query, decisionFilter, dateFilter, now]);

  const allowedCount = sessions.filter((session) => session.decision === 'allowed').length;

  return (
    <div className="max-w-[1000px] mx-auto w-full flex flex-col gap-space-xl">
      {/* B1. Hero Card - Total Sessions always shows the full count */}
      <SessionHero totalSessions={allowedCount} />

      {/* B2. Live Connection Transparency Banner */}
      <TransparencyBanner />

      {/* B3. Sessions Panel (Filter Bar + 5-column Table + Footer) */}
      <SessionsPanel
        sessions={filteredSessions}
        totalCount={sessions.length}
        query={query}
        onQueryChange={setQuery}
        decisionFilter={decisionFilter}
        onDecisionFilterChange={setDecisionFilter}
        dateFilter={dateFilter}
        onDateFilterChange={setDateFilter}
        onReset={handleResetFilters}
        onExport={handleExport}
      />

      {/* B4. How Remote Support Works Card */}
      <PrivacyStandardsCard />
    </div>
  );
}
