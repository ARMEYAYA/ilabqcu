import React from 'react';
import Icon from '../Icon';
import TicketCard from './TicketCard';
import HelpTipBox from './HelpTipBox';

export default function TicketList({ tickets, selectedTicketId, onSelectTicket }) {
  return (
    <div className="flex flex-col gap-space-md">
      {/* Header Row */}
      <div className="flex items-center justify-between px-space-xs select-none">
        <span className="text-label-caps uppercase tracking-wider text-on-surface-variant font-semibold">
          My help requests ({tickets.length})
        </span>
        <span className="text-code-sm text-primary flex items-center gap-1 font-code">
          <Icon name="sync" size={14} className="text-primary animate-spin-reverse" />
          <span>Live</span>
        </span>
      </div>

      {/* Ticket Cards */}
      <div className="flex flex-col gap-space-sm">
        {tickets.map((ticket) => (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            isSelected={ticket.id === selectedTicketId}
            onSelect={onSelectTicket}
          />
        ))}
      </div>

      {/* Tip Box */}
      <HelpTipBox />
    </div>
  );
}
