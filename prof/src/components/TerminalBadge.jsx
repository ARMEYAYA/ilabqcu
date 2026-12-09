import React from 'react';
import { Monitor } from 'lucide-react';

export default function TerminalBadge({ terminalId, size = 'md', showIcon = false }) {
  const sizeClasses = {
    sm: 'px-2.5 py-0.5 text-xs gap-1.5',
    md: 'px-3 py-1 text-xs gap-1.5',
    lg: 'px-3.5 py-1.5 text-sm gap-2',
  }[size] || 'px-3 py-1 text-xs gap-1.5';

  const iconSize = size === 'lg' ? 16 : 13;

  return (
    <span
      className={`inline-flex items-center rounded-md border border-blue-200 bg-blue-50 font-semibold tracking-wide text-blue-600 ${sizeClasses}`}
    >
      {showIcon && <Monitor size={iconSize} className="shrink-0 text-blue-600" />}
      <span>{terminalId || 'TCP-01'}</span>
    </span>
  );
}
