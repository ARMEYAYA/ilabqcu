import React, { useState } from 'react';
import Icon from '../Icon';
import PersonCell from './PersonCell';
import AuthBadge from './AuthBadge';
import { formatDateTime, formatDuration, formatClock } from '../../utils/time';
import { useApp } from '../../store/appContext';
import { ROLE_LABELS, DECISION_LABELS } from '../../utils/copy';

export default function SessionRow({ session }) {
  const [isOpen, setIsOpen] = useState(false);
  const { now } = useApp();
  const isInProgress = session.isActive;
  const endMs = session.endAt ? new Date(session.endAt).getTime() : now.getTime();
  const elapsedMinutes = isInProgress
    ? Math.max(0, Math.floor((now.getTime() - new Date(session.timestamp).getTime()) / 60000))
    : session.endAt
    ? Math.max(0, Math.ceil((new Date(session.endAt).getTime() - new Date(session.timestamp).getTime()) / 60000))
    : session.durationMinutes || 0;
  const authorizationText = session.decision === 'denied'
    ? 'You denied this request. No session started.'
    : session.decision === 'no_answer'
    ? 'No answer was given within 60 seconds. No session started.'
    : session.viaWindow
    ? `Started under your permission window until ${formatClock(session.windowEndAt)}.`
    : session.role.toLowerCase() === 'technician'
    ? 'An IT Admin approved the request and you allowed the session.'
    : 'You allowed this session.';

  return (
    <>
    <tr className="bg-surface-container-low hover:bg-surface-container-high transition-colors cursor-pointer" onClick={() => setIsOpen((value) => !value)}>
      {/* 1. Date & Time */}
      <td className="py-space-md px-space-lg whitespace-nowrap">
        <div className="flex flex-col">
          <span className="text-body-medium text-on-surface font-medium leading-snug">
            {formatDateTime(session.timestamp, now)}
          </span>
        </div>
      </td>

      {/* 2. Who Connected */}
      <td className="py-space-md px-space-lg whitespace-nowrap">
        <PersonCell
          name={session.name}
          initials={session.initials}
          role={session.role}
          roleIcon={session.roleIcon}
          tone={session.tone}
        />
      </td>

      {/* 3. Description */}
      <td className="py-space-md px-space-lg">
        <span className="block max-w-[240px] truncate text-body-default text-on-surface" title={session.description || ''}>
          {session.description || '-'}
        </span>
      </td>

      {/* 4. Duration */}
      <td className="py-space-md px-space-lg whitespace-nowrap">
        {isInProgress ? (
          <div className="flex items-center gap-1.5 text-code-default text-warning font-code">
            <span className="w-1.5 h-1.5 rounded-full bg-warning animate-pulse shrink-0" />
            <span>{formatDuration(elapsedMinutes)}</span>
          </div>
        ) : (
          <span className="text-code-default text-on-surface font-code">
            {session.decision === 'allowed'
              ? formatDuration(elapsedMinutes)
              : '-'}
          </span>
        )}
      </td>

      {/* 5. Your Decision */}
      <td className="py-space-md px-space-lg whitespace-nowrap">
        <DecisionBadge decision={session.decision || 'allowed'} />
      </td>

      {/* 6. Authorization (Left-aligned) */}
      <td className="py-space-md px-space-lg whitespace-nowrap text-left">
        <div className="flex items-center justify-between gap-space-sm">
          {session.decision === 'allowed' ? (
            <AuthBadge auth={session.auth} />
          ) : (
            <span aria-label="Not applicable">-</span>
          )}
          <button type="button" aria-expanded={isOpen} aria-controls={`session-details-${session.id}`} aria-label={isOpen ? 'Hide details' : 'Show details'} onClick={(event) => { event.stopPropagation(); setIsOpen((value) => !value); }} className="p-space-xs rounded-lg hover:bg-surface-container-highest">
            <Icon name={isOpen ? 'expand_less' : 'expand_more'} size={18} />
          </button>
        </div>
      </td>
    </tr>
    {isOpen && <tr id={`session-details-${session.id}`}><td colSpan="6" className="bg-surface-container-lowest py-space-md px-space-lg">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-space-md">
        <Detail label="Operator" value={`${session.name} (${ROLE_LABELS[session.role.toLowerCase()] || session.role})`} />
        <Detail label="Description" value={session.description || '-'} />
        <Detail label="Started" value={formatDateTime(session.timestamp, now)} />
        <Detail label="Ended" value={session.decision === 'allowed' ? (isInProgress ? 'In progress' : session.endAt ? formatDateTime(session.endAt, now) : 'In progress') : '-'} />
        <Detail label="Duration" value={session.decision === 'allowed' ? formatDuration(elapsedMinutes) : '-'} />
        <Detail label="Authorization" value={session.decision === 'allowed' ? authorizationText : session.decision === 'denied' ? authorizationText : authorizationText} />
        {session.decision === 'denied' && session.role.toLowerCase() === 'technician' && (
          <Detail label="Approval" value="An IT Admin approved the request, but you denied it." />
        )}
      </div>
    </td></tr>}
    </>
  );
}

function Detail({ label, value }) {
  return <div><div className="text-label-caps uppercase text-on-surface-variant">{label}</div><div className="text-body-default text-on-surface mt-1">{value}</div></div>;
}

function DecisionBadge({ decision }) {
  const styles = {
    allowed: 'bg-tertiary/10 text-tertiary',
    denied: 'bg-error/10 text-error',
    no_answer: 'bg-surface-container-highest text-on-surface-variant',
  };
  const icons = {
    allowed: 'check_circle',
    denied: 'block',
    no_answer: 'schedule',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-space-md py-1 rounded-full text-label-caps font-semibold ${styles[decision]}`}>
      <Icon name={icons[decision]} size={14} />
      <span>{DECISION_LABELS[decision]}</span>
    </span>
  );
}
