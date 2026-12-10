import React from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon';
import NoticeCard from './NoticeCard';
import { useApp } from '../store/appContext';
import { formatRelative, formatClock, formatDuration } from '../utils/time';

export default function RecentUpdates({ title = "Recent Updates & Notices", className = "" }) {
  const navigate = useNavigate();
  const { notices, markAllNoticesRead, markNoticeRead, now } = useApp();

  // Show the first 3 items per requirement F3
  const displayNotices = notices.slice(0, 4);

  const handleNoticeClick = (item) => {
    markNoticeRead(item.id);
    if (item.link) {
      navigate(item.link.to, { state: item.link.state });
    }
  };

  return (
    <div className={`w-full ${className}`}>
      {/* Header Row - No View all alerts link */}
      <div className="flex items-center gap-space-sm mb-space-md select-none">
        <Icon name="notifications_active" size={20} className="text-primary" />
        <h3 className="text-headline-md text-on-surface font-semibold leading-tight">
          {title}
        </h3>
        {!notices.every((notice) => notice.read) && <button type="button" onClick={markAllNoticesRead} className="ml-auto text-primary text-body-sm">Mark all as read</button>}
      </div>

      {/* Grid: 3 items */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
        {displayNotices.map((item) => {
          const isClickable = !!item.link;
          return (
            <NoticeCard
              key={item.id}
              type={item.type}
              title={item.endAt
                ? `${item.title} until ${formatClock(item.endAt)}`
                : item.durationMinutes
                ? `${item.title} - ${formatDuration(item.durationMinutes)}`
                : item.title}
              time={formatRelative(item.createdAt, now)}
              text={item.text}
              unread={!item.read}
              onClick={isClickable ? () => handleNoticeClick(item) : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}
