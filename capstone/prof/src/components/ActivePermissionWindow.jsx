import React, { useState, useEffect, useRef } from 'react';
import Icon from './Icon';
import { formatClock, formatRemaining } from '../utils/time';
import usePopover from '../hooks/usePopover';

export default function ActivePermissionWindow({
  title,
  author = "Granted by you",
  endAt = '2026-11-19T17:00:00',
  onCancel,
  onEnd,
  now,
  className = ""
}) {
  const popoverRef = useRef(null);
  const cancelTriggerRef = useRef(null);
  const endHandledRef = useRef(false);
  const cancelPopover = usePopover('cancel-permission', cancelTriggerRef, popoverRef);
  const showConfirm = cancelPopover.isOpen;
  const remainingString = formatRemaining(endAt, now);
  const displayTitle = title || `IT Admins can control your computer until ${formatClock(endAt)}`;

  useEffect(() => {
    if (remainingString === 'Ending now' && !endHandledRef.current) {
      endHandledRef.current = true;
      if (onEnd) onEnd();
      else if (onCancel) onCancel();
    }
  }, [remainingString, onCancel, onEnd]);

  // Click outside to close confirm popover

  return (
    <div
      className={`w-full bg-surface-container rounded-xl p-space-lg flex flex-col md:flex-row md:items-center justify-between gap-space-md shadow-md ${className}`}
    >
      {/* Left side: Icon + Content */}
      <div className="flex items-start gap-space-md">
        {/* 48px Tile */}
        <div className="w-12 h-12 rounded-xl bg-tertiary-container/20 text-tertiary flex items-center justify-center shrink-0 select-none">
          <Icon name="verified_user" size={24} />
        </div>

        {/* Text information */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2 select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
            <span className="text-tertiary text-label-caps font-semibold uppercase tracking-wider">
              ACTIVE PERMISSION WINDOW
            </span>
          </div>

          <h3 className="text-headline-md text-on-surface font-semibold mt-0.5 leading-snug">
            {displayTitle}
          </h3>

          <div className="flex items-center gap-1.5 mt-1 text-on-surface-variant select-none">
            <Icon name="hourglass_top" size={16} className="text-outline" />
            <span className="text-code-default text-outline font-code">
              {remainingString} - {author}
            </span>
          </div>

          {/* Helper text matching requirement D4 */}
          <p className="text-body-sm text-on-surface-variant mt-1.5">
            Sessions can start without asking while this is active. You can still stop any session immediately.
          </p>
        </div>
      </div>

      {/* Right side: Cancel button with Confirm Popover */}
      <div className="relative self-end md:self-center" ref={popoverRef}>
        <button
          ref={cancelTriggerRef}
          type="button"
          onClick={cancelPopover.toggle}
          aria-expanded={showConfirm}
          aria-controls="cancel-permission-confirm"
          className="flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface-container-high hover:bg-error-container/20 text-error text-body-default font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
        >
          <Icon name="cancel" size={18} className="text-error" />
          <span>Cancel permission</span>
        </button>

        {/* Confirm Popover */}
        {showConfirm && (
          <div id="cancel-permission-confirm" className="absolute right-0 bottom-full mb-2 w-72 bg-surface-container-high border border-outline-variant/30 rounded-xl shadow-2xl p-space-md z-30 flex flex-col gap-space-sm select-none animate-in fade-in slide-in-from-bottom-1 duration-150">
            <p className="text-body-default font-medium text-on-surface leading-snug">
              Cancel IT access? Any running session will keep running until you stop it.
            </p>
            <div className="flex items-center justify-end gap-space-xs pt-1">
              <button
                type="button"
                onClick={() => cancelPopover.close()}
                className="px-space-md py-1 rounded-lg bg-surface-container-highest text-on-surface text-body-sm font-medium hover:bg-surface-bright transition-colors"
              >
                Keep access
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelPopover.close();
                  if (onCancel) onCancel();
                }}
                className="px-space-md py-1 rounded-lg bg-error-container/40 text-error hover:bg-error-container/60 text-body-sm font-semibold transition-colors"
              >
                Cancel now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
