import React from 'react';

export default function StatusPill({
  variant = 'green',
  dotColor,
  showDot = false,
  icon,
  className = '',
  isCode = false,
  children
}) {
  const variantStyles = {
    green: 'bg-tertiary-container/20 text-tertiary',
    cyan: 'bg-primary-container/20 text-primary-container',
    violet: 'bg-secondary-container/30 text-secondary',
    dark: 'bg-surface-container-lowest text-outline',
    neutral: 'bg-surface-container-high text-on-surface-variant',
    ready: 'bg-tertiary-container/20 text-tertiary px-space-sm py-0.5 text-code-sm font-code',
  };

  const fontStyle = isCode ? 'font-code' : '';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-space-sm py-0.5 rounded-full text-label-caps font-semibold tracking-wider select-none ${variantStyles[variant] || ''} ${fontStyle} ${className}`}
    >
      {showDot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
            dotColor || (variant === 'green' ? 'bg-tertiary' : 'bg-primary-container')
          }`}
        />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
