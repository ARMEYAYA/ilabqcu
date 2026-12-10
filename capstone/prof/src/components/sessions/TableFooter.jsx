import React from 'react';

export default function TableFooter({ visibleCount = 4, totalCount = 4 }) {
  return (
    <div className="flex items-center justify-between pt-space-xs text-on-surface-variant text-body-sm select-none">
      {/* Left count only */}
      <span>
        Showing {visibleCount} of {totalCount} remote requests
      </span>
    </div>
  );
}
