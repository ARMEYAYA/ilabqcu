import React from 'react';

export default function AuthBadge({ auth }) {
  const isAllowed = auth === 'You allowed it';
  const isTechnicianAllowed = auth === 'Admin approved + You allowed it';
  const tooltipText = isTechnicianAllowed
    ? 'An IT Admin approved this request and you allowed the session.'
    : undefined;

  return (
    <span
      title={tooltipText}
      className={`inline-flex items-center gap-1.5 px-space-md py-1 rounded-full text-label-caps font-semibold select-none ${
        isAllowed
          ? 'bg-tertiary/10 text-tertiary'
          : 'bg-primary/10 text-primary'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
          isAllowed ? 'bg-tertiary' : 'bg-primary'
        }`}
      />
      <span>{auth}</span>
    </span>
  );
}
