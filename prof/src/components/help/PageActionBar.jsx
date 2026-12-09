import React from 'react';
import Icon from '../Icon';

export default function PageActionBar({ onToggleDrawer }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-lg">
      {/* Left Column */}
      <div className="flex flex-col gap-space-xs">
        {/* Top Tag Row - only SELF SERVICE chip */}
        <div className="flex items-center gap-space-sm select-none">
          <span className="px-space-sm py-0.5 rounded-full bg-secondary-container/20 text-secondary text-label-caps uppercase tracking-wider font-semibold">
            SELF SERVICE
          </span>
        </div>

        {/* H1 */}
        <h1 className="text-display-lg text-on-surface tracking-tight font-semibold mt-1">
          My Help Requests
        </h1>

        {/* Subtitle */}
        <p className="text-body-default text-on-surface-variant max-w-xl mt-0.5">
          Send a help request to IT and follow its status and replies.
        </p>
      </div>

      {/* Right: New help request button */}
      <button
        type="button"
        onClick={onToggleDrawer}
        className="inline-flex items-center gap-space-sm px-space-xl py-space-sm rounded-lg bg-primary text-on-primary text-headline-sm font-semibold shadow-md hover:opacity-95 active:scale-[0.98] transition-all self-start md:self-end focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80"
      >
        <Icon name="add" size={18} className="text-on-primary" />
        <span>New help request</span>
      </button>
    </div>
  );
}
