import React from 'react';
import Icon from './Icon';
import { useApp } from '../store/appContext';

export default function Toast() {
  const { sessionToast, dismissToast } = useApp();
  if (!sessionToast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-[60] max-w-sm bg-surface-container-high rounded-xl shadow-xl ring-1 ring-outline-variant/40 p-space-md flex items-center gap-space-sm"
    >
      <Icon name="check_circle" size={18} className="text-tertiary shrink-0" />
      <span className="text-body-default text-on-surface flex-1">{sessionToast}</span>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={dismissToast}
        className="min-h-11 min-w-11 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-highest"
      >
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}
