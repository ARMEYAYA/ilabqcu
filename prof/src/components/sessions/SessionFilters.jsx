import React from 'react';
import Icon from '../Icon';
import { DECISION_LABELS } from '../../utils/copy';

export default function SessionFilters({
  query,
  onQueryChange,
  decisionFilter,
  onDecisionFilterChange,
  dateFilter = 'all',
  onDateFilterChange,
  onReset,
  onExport,
  exportDisabled,
}) {
  const handleToggleDecision = (decision) => {
    if (decisionFilter === decision) {
      onDecisionFilterChange(null);
    } else {
      onDecisionFilterChange(decision);
    }
  };

  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-space-md">
      {/* Search Bar */}
      <div className="relative flex-1 max-w-md">
        <div className="absolute left-space-md top-1/2 -translate-y-1/2 text-outline pointer-events-none flex items-center justify-center">
          <Icon name="search" size={18} />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search by name, role, description, or date..."
          className="w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-body-default pl-10 pr-space-md py-2 rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-primary/80 shadow-inner"
        />
      </div>

      {/* Right Filters Group */}
      <div className="flex items-center gap-space-sm flex-wrap self-end md:self-auto">
        {/* 1. Date Filter Select */}
        <div className="relative flex items-center bg-surface-container-lowest px-space-md py-1.5 rounded-lg text-on-surface-variant text-body-sm select-none">
          <Icon name="calendar_today" size={16} className="text-outline shrink-0 mr-1.5" />
          <select
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => onDateFilterChange && onDateFilterChange(e.target.value)}
            className="appearance-none bg-transparent text-on-surface-variant text-body-sm pr-6 focus:outline-none focus:ring-2 focus:ring-primary/80 rounded cursor-pointer"
          >
            <option value="all" className="bg-surface-container-high text-on-surface">
              All dates
            </option>
            <option value="today" className="bg-surface-container-high text-on-surface">
              Today
            </option>
            <option value="7days" className="bg-surface-container-high text-on-surface">
              Last 7 days
            </option>
            <option value="30days" className="bg-surface-container-high text-on-surface">
              Last 30 days
            </option>
          </select>
          <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-outline flex items-center">
            <Icon name="expand_more" size={16} />
          </div>
        </div>

        {/* 2. Decision Toggles */}
        <button
          type="button"
          aria-pressed={decisionFilter === 'allowed'}
          onClick={() => handleToggleDecision('allowed')}
          className={`px-space-md py-1.5 rounded-lg text-body-sm transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80 ${
            decisionFilter === 'allowed'
              ? 'bg-primary text-on-primary font-medium shadow-sm'
              : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-bright'
          }`}
        >
          {DECISION_LABELS.allowed}
        </button>
        <button
          type="button"
          aria-pressed={decisionFilter === 'denied'}
          onClick={() => handleToggleDecision('denied')}
          className={`px-space-md py-1.5 rounded-lg text-body-sm transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80 ${
            decisionFilter === 'denied'
              ? 'bg-primary text-on-primary font-medium shadow-sm'
              : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-bright'
          }`}
        >
          {DECISION_LABELS.denied}
        </button>

        {/* 4. Reset Button */}
        <button
          type="button"
          onClick={onReset}
          title="Reset Filters"
          aria-label="Reset filters"
          className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80"
        >
          <Icon name="refresh" size={18} />
        </button>
        <button type="button" onClick={onExport} disabled={exportDisabled} aria-disabled={exportDisabled} aria-label="Export my history" className="flex items-center gap-1 px-space-sm py-1.5 rounded-lg text-body-sm bg-surface-container-high disabled:opacity-50">
          <Icon name="download" size={16} /><span className="hidden sm:inline">Export my history</span>
        </button>
      </div>
    </div>
  );
}
