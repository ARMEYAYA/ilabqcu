import React from 'react';
import Icon from '../Icon';
import { useApp } from '../../store/appContext';
import { formatDateTime } from '../../utils/time';

export default function EventPill({ icon, colorClass = 'text-tertiary', text, createdAt }) {
  const { now } = useApp();
  return (
    <div className="flex justify-center my-space-xs select-none">
      <div className="px-space-md py-1 rounded-full bg-surface-container-lowest text-on-surface-variant text-label-caps flex items-center gap-space-xs shadow-sm">
        <Icon name={icon} size={14} className={colorClass} />
        <span>{text}{createdAt ? ` - ${formatDateTime(createdAt, now)}` : ''}</span>
      </div>
    </div>
  );
}
