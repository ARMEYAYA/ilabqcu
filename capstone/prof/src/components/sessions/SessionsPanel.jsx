import React from 'react';
import SessionFilters from './SessionFilters';
import SessionsTable from './SessionsTable';
import TableFooter from './TableFooter';

export default function SessionsPanel({
  sessions,
  totalCount,
  query,
  onQueryChange,
  decisionFilter,
  onDecisionFilterChange,
  dateFilter,
  onDateFilterChange,
  onReset,
  onExport,
}) {
  return (
    <section className="rounded-xl bg-surface-container p-space-lg shadow-md flex flex-col gap-space-lg">
      {/* (a) Filter Bar */}
      <SessionFilters
        query={query}
        onQueryChange={onQueryChange}
        decisionFilter={decisionFilter}
        onDecisionFilterChange={onDecisionFilterChange}
        dateFilter={dateFilter}
        onDateFilterChange={onDateFilterChange}
        onReset={onReset}
        onExport={onExport}
        exportDisabled={sessions.length === 0}
      />

      {/* (b) Sessions Table (5 columns, newest first) */}
      <SessionsTable sessions={sessions} totalCount={totalCount} />

      {/* (c) Table Footer */}
      <TableFooter visibleCount={sessions.length} totalCount={totalCount} />
    </section>
  );
}
