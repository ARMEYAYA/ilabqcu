import React from 'react';
import Icon from '../Icon';
import TicketStatusPill from './TicketStatusPill';
import { useApp } from '../../store/appContext';
import { formatRelative } from '../../utils/time';

export default function TicketCard({ ticket, isSelected, onSelect }) {
  const { now } = useApp();
  const latestItem = [...(ticket.items || [])].reverse().find((item) => item.created_at);
  const subtitle = ticket.subtitleMeta || (latestItem ? `${formatRelative(latestItem.created_at, now)} by ${ticket.assignedTo || 'Elena Vance'}` : '');
  return (
    <article
      onClick={() => onSelect(ticket.id)}
      className={`p-space-lg rounded-xl cursor-pointer transition-all flex flex-col gap-space-sm group select-none ${
        isSelected
          ? 'bg-surface-container-high shadow-md hover:bg-surface-container-highest'
          : 'bg-surface-container hover:bg-surface-container-high'
      }`}
    >
      {/* Row 1: Ticket Number & Status Pill */}
      <div className="flex items-center justify-between">
        <span
          className={`text-code-default tracking-tight font-code ${
            isSelected ? 'text-primary font-medium' : 'text-outline'
          }`}
        >
          {ticket.number}
        </span>
        <TicketStatusPill status={ticket.status} />
      </div>

      {/* Row 2: Title */}
      <h3 className="text-headline-sm text-on-surface leading-snug line-clamp-2 group-hover:text-primary transition-colors font-semibold">
        {ticket.title}
      </h3>

      {/* Row 3: Footer meta + chevron */}
      <div className="flex items-center justify-between pt-space-xs text-body-sm text-on-surface-variant">
        <span className="truncate pr-2">{subtitle}</span>
        <Icon
          name="chevron_right"
          size={16}
          className="text-outline group-hover:text-primary transition-colors shrink-0"
        />
      </div>
    </article>
  );
}
