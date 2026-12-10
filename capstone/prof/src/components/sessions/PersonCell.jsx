import React from 'react';
import Icon from '../Icon';
import { ROLE_LABELS } from '../../utils/copy';

export default function PersonCell({ name, initials, role, roleIcon, tone = 'primary' }) {
  // Normalize role to strictly "Admin" or "Technician" per requirement E
  const isTechnician = role === 'Technician' || role?.toLowerCase().includes('tech');
  const normalizedRole = isTechnician ? ROLE_LABELS.technician : ROLE_LABELS.admin;
  const effectiveIcon = isTechnician ? 'build' : 'security';

  const toneClasses = {
    primary: {
      avatarBg: 'bg-primary/10 text-primary',
      chipBg: 'bg-primary/10 text-primary',
    },
    tertiary: {
      avatarBg: 'bg-tertiary/10 text-tertiary',
      chipBg: 'bg-tertiary/10 text-tertiary',
    },
    secondary: {
      avatarBg: 'bg-secondary/10 text-secondary',
      chipBg: 'bg-secondary/10 text-secondary',
    },
  };

  const selectedTone = toneClasses[tone] || toneClasses.primary;

  return (
    <div className="flex items-center gap-space-md select-none">
      {/* Avatar */}
      <div
        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-semibold text-headline-sm ${selectedTone.avatarBg}`}
      >
        {initials}
      </div>

      {/* Info Column */}
      <div className="flex flex-col">
        <span className="text-body-medium text-on-surface font-medium leading-snug">
          {name}
        </span>
        <div
          className={`inline-flex items-center gap-1 text-label-caps px-2 py-0.5 rounded-full w-fit mt-0.5 font-semibold ${selectedTone.chipBg}`}
        >
          <Icon name={effectiveIcon} size={12} />
          <span>{normalizedRole}</span>
        </div>
      </div>
    </div>
  );
}
