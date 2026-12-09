import React from 'react';

export default function TicketStatusPill({ status, className = '' }) {
  let textClass = 'text-primary';
  let bgClass = 'bg-primary/10';
  let dotClass = 'bg-primary';

  if (status === 'In progress') {
    textClass = 'text-warning';
    bgClass = 'bg-warning/15';
    dotClass = 'bg-warning';
  } else if (status === 'Resolved') {
    textClass = 'text-tertiary';
    bgClass = 'bg-tertiary-container/20';
    dotClass = 'bg-tertiary';
  } else if (status === 'Closed') {
    textClass = 'text-on-surface-variant';
    bgClass = 'bg-surface-container-highest';
    dotClass = 'bg-outline';
  } else if (status === 'New') {
    textClass = 'text-primary';
    bgClass = 'bg-primary/10';
    dotClass = 'bg-primary';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-space-sm py-0.5 rounded-full text-label-caps select-none font-semibold ${bgClass} ${textClass} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
      <span>{status}</span>
    </span>
  );
}
