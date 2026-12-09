const formatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const clockFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
});

function dateOnly(value) {
  const date = new Date(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function isToday(iso, now) {
  return dateOnly(iso) === dateOnly(now);
}

export function isYesterday(iso, now) {
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  return dateOnly(iso) === dateOnly(yesterday);
}

export function formatClock(iso) {
  return clockFormatter.format(new Date(iso));
}

export function formatDateTime(iso, now) {
  const time = formatClock(iso);
  if (isToday(iso, now)) return `Today, ${time}`;
  if (isYesterday(iso, now)) return `Yesterday, ${time}`;
  return `${formatter.format(new Date(iso))}`;
}

export function formatRelative(iso, now) {
  const diffMinutes = Math.max(0, Math.floor((new Date(now).getTime() - new Date(iso).getTime()) / 60000));
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes} mins ago`;
  if (diffMinutes < 120) return '1 hr ago';
  if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)} hrs ago`;
  if (isYesterday(iso, now)) return 'Yesterday';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(iso));
}

export function formatRemaining(isoEnd, now) {
  const diffMinutes = Math.ceil((new Date(isoEnd).getTime() - new Date(now).getTime()) / 60000);
  if (diffMinutes <= 0) return 'Ending now';
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m remaining` : `${minutes}m remaining`;
}

export function formatDuration(minutes) {
  const value = Number(minutes);
  return `${value} min${value === 1 ? '' : 's'}`;
}

export function groupLabel(iso, now) {
  return isToday(iso, now) ? 'Today' : 'Earlier';
}
