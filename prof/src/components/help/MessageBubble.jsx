import React from 'react';
import { useApp } from '../../store/appContext';
import { formatDateTime } from '../../utils/time';
import { ROLE_LABELS } from '../../utils/copy';

export default function MessageBubble({ message }) {
  // Only render notes where visible_to_employee === true per requirement D4
  if (message.visible_to_employee === false) {
    return null;
  }

  const isEmployee = message.sender === 'employee' || message.author_id === 'elena';
  const roleLabel =
    message.role === ROLE_LABELS.admin || message.role === ROLE_LABELS.technician ? message.role : null;
  const content = message.text || message.note || '';
  const { now } = useApp();

  return (
    <div
      className={`flex items-start gap-space-md max-w-[85%] transition-opacity duration-200 animate-fadeIn ${
        isEmployee ? 'self-end flex-row-reverse' : 'self-start'
      }`}
    >
      {/* 36x36 Avatar */}
      <div
        className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-headline-sm font-semibold select-none shadow-sm ${
          isEmployee
            ? 'bg-secondary-container text-on-secondary-container'
            : 'bg-primary text-on-primary'
        }`}
      >
        {message.initials || (isEmployee ? 'EV' : 'IT')}
      </div>

      {/* Message Content Container */}
      <div className={`flex flex-col gap-space-xs ${isEmployee ? 'items-end' : 'items-start'}`}>
        {/* Name / Time Header Row */}
        <div className="flex items-baseline gap-space-sm select-none">
          {isEmployee ? (
            <>
              <span className="text-code-sm text-outline font-code">
                {message.created_at ? formatDateTime(message.created_at, now) : ''}
              </span>
              <span className="text-body-medium text-on-surface font-medium">
                You
              </span>
            </>
          ) : (
            <>
              <span className="text-body-medium text-on-surface font-medium">
                {message.author}
              </span>
              {roleLabel && (
                <span className="text-tertiary text-label-caps font-semibold uppercase tracking-wider ml-1">
                  {roleLabel}
                </span>
              )}
              <span className="text-code-sm text-outline font-code">
                {message.created_at ? formatDateTime(message.created_at, now) : ''}
              </span>
            </>
          )}
        </div>

        {/* Bubble */}
        <div
          className={`p-space-md rounded-xl text-left break-words text-body-default text-on-surface shadow-sm leading-relaxed ${
            isEmployee
              ? 'rounded-tr-sm bg-primary/15'
              : 'rounded-tl-sm bg-surface-container-high'
          }`}
        >
          {/* Safe plain text, never dangerouslySetInnerHTML */}
          {content}
        </div>
      </div>
    </div>
  );
}
