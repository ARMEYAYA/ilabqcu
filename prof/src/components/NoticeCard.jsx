import React from 'react';
import Icon from './Icon';

export default function NoticeCard({
  icon,
  title,
  time,
  text,
  type = 'permission',
  onClick,
  unread = false,
  className = ""
}) {
  const style = type === 'help_request'
    ? { icon: 'support_agent', tile: 'bg-primary/10 text-primary' }
    : type === 'permission'
    ? { icon: 'verified_user', tile: 'bg-tertiary/10 text-tertiary' }
    : { icon: 'desktop_windows', tile: 'bg-secondary/10 text-secondary' };
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(event) => {
        if (onClick && (event.key === 'Enter' || event.key === ' ')) onClick();
      }}
      className={`bg-surface-container rounded-xl p-space-md flex items-start gap-space-md transition-colors shadow-md select-none ${
        onClick
          ? 'cursor-pointer hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary'
          : 'hover:bg-surface-container-high'
      } ${className}`}
    >
      {/* 40px Tile */}
      <div
        className={`w-10 h-10 rounded-lg ${style.tile} flex items-center justify-center shrink-0`}
      >
        <Icon name={icon || style.icon} size={20} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h4 className={`text-body-default text-on-surface truncate leading-snug ${unread ? 'font-medium' : 'font-normal'}`}>
            {title}
          </h4>
          {unread && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
          <span className="text-code-sm text-outline font-code shrink-0">
            {time}
          </span>
        </div>
        <p className="text-body-sm text-on-surface-variant mt-0.5 truncate leading-normal">
          {text}
        </p>
      </div>
    </div>
  );
}
