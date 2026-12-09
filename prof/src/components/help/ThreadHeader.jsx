import React from 'react';
import Icon from '../Icon';
import TicketStatusPill from './TicketStatusPill';

export default function ThreadHeader({ ticket }) {
  const isAssigned = !!ticket.assignedTo && ticket.status !== 'New';
  const assignedText = isAssigned
    ? `Assigned to: ${ticket.assignedTo}`
    : 'Not assigned yet';

  const statusExplanation = {
    New: 'IT has been notified and will pick this up.',
    'In progress': 'Someone from IT is working on it.',
    Resolved: 'IT marked this as fixed. You can still reply if something is still wrong.',
    Closed: 'No further action is needed.',
  }[ticket.status] || '';
  const steps = ['New', 'In progress', 'Resolved', 'Closed'];
  const currentIndex = steps.indexOf(ticket.status);

  return (
    <div className="p-space-lg bg-surface-container-high flex flex-col gap-space-xs border-b border-outline-variant/30 select-none">
      {/* Row 1: Number + Status Pill, Assigned info */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-space-sm">
          <span className="text-code-default font-semibold text-primary font-code">
            {ticket.number}
          </span>
          <TicketStatusPill status={ticket.status} />
        </div>
        <span className="text-body-sm text-on-surface-variant">
          {assignedText}
        </span>
      </div>

      {/* Row 2: Title */}
      <h2 className="text-headline-md text-on-surface leading-snug font-semibold mt-0.5">
        {ticket.title}
      </h2>
      <p className="text-body-sm text-on-surface-variant">{statusExplanation}</p>
      <div className="flex flex-wrap items-center gap-space-xs pt-space-xs" aria-label="Help request status">
        {steps.map((step, index) => (
          <React.Fragment key={step}>
            {index > 0 && <Icon name="chevron_right" size={14} className="text-outline" />}
            <span aria-current={index === currentIndex ? 'step' : undefined} className={`text-label-caps ${index === currentIndex ? 'bg-primary/10 text-primary rounded-full px-space-sm py-0.5' : index < currentIndex ? 'text-tertiary' : 'text-outline'}`}>
              {index < currentIndex && <Icon name="check_circle" size={14} className="inline mr-1" />}{step}
            </span>
          </React.Fragment>
        ))}
      </div>

    </div>
  );
}
