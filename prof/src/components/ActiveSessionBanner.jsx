import React, { useState, useEffect } from 'react';
import Icon from './Icon';
import { formatClock } from '../utils/time';

export default function ActiveSessionBanner({
  authorization = 'employee_consent',
  mode = 'control',
  adminName,
  operatorRole = 'Admin',
  initialSeconds = 878, // 00:14:38
  onEnd,
  onChangeMode,
  viaWindow = false,
  windowEndAt,
  onStartUnderWindow,
  windowEnabled = false,
  className = ""
}) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTimer = (totalSec) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const effectiveAdmin = adminName || 'Maria';
  const tagText = 'LIVE REMOTE CONTROL';
  const iconName = 'touch_app';
  const borderColor = 'border-l-warning';

  const descriptionText =
    viaWindow
      ? `IT Admin ${effectiveAdmin} is connected under your permission window until ${formatClock(windowEndAt)}.`
      : authorization === 'admin_approval_and_employee_consent' ||
    authorization === 'technician_approved_and_allowed'
      ? 'IT Technician Marcus Cole is connected and can control your computer. An IT Admin approved this session and you allowed it.'
      : `IT ${operatorRole} ${effectiveAdmin} is connected and can control your computer.`;

  const authSourceText =
    authorization === 'admin_approval_and_employee_consent' ||
    authorization === 'technician_approved_and_allowed'
      ? 'Admin approved + You allowed it'
      : 'Started with your permission';

  return (
    <div
      className={`w-full bg-surface-container border-l-4 ${borderColor} rounded-xl p-space-lg flex flex-col md:flex-row md:items-center justify-between gap-space-md shadow-md ${className}`}
    >
      {/* Left side: Icon + Content */}
      <div className="flex items-start gap-space-md">
        {/* 48px tile */}
        <div
          className="relative w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center shrink-0 text-warning"
        >
          <Icon name={iconName} size={24} />
          <span
            className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-warning animate-pulse"
          />
        </div>

        {/* Text information */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-space-sm select-none">
            <h2 className="text-headline-md text-on-surface font-semibold leading-tight">
              Active Session in Progress
            </h2>
            <span className="text-label-caps px-space-sm py-0.5 rounded-full font-semibold uppercase tracking-wider bg-warning/20 text-warning">
              {tagText}
            </span>
            {viaWindow && (
              <span className="text-label-caps px-space-sm py-0.5 rounded-full font-semibold bg-tertiary/10 text-tertiary">
                Under your time window
              </span>
            )}
            <span className="text-code-sm text-outline font-code">
              {authSourceText}
            </span>
          </div>
          <p className="text-body-default text-on-surface-variant mt-1 leading-relaxed max-w-2xl">
            {descriptionText}
          </p>
        </div>
      </div>

      {/* Right side: Timer + Stop Session Button + Dev Toggle */}
      <div className="flex items-center gap-space-sm shrink-0 self-end md:self-center">
        {import.meta.env.DEV && onStartUnderWindow && (
          <button
            type="button"
            disabled={!windowEnabled}
            onClick={onStartUnderWindow}
            className="text-[10px] text-outline font-code px-1.5 py-0.5 rounded bg-surface-container-lowest hover:text-on-surface disabled:opacity-50 border border-outline-variant/30"
          >
            Start session under window
          </button>
        )}

        {/* Timer Chip */}
        <div className="flex items-center gap-space-xs bg-surface-container-lowest px-space-md py-space-xs rounded-lg text-on-surface-variant select-none">
          <Icon name="timer" size={16} />
          <span className="text-code-default text-on-surface font-code tracking-wide">
            {formatTimer(seconds)}
          </span>
        </div>

        {/* Stop session now Button */}
        <button
          type="button"
          onClick={() => onEnd && onEnd(seconds)}
          className="flex items-center gap-space-xs px-space-md py-space-xs rounded-lg text-error hover:bg-error-container/20 font-medium text-body-default transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
        >
          <Icon name="stop_circle" size={20} className="text-error" />
          <span>Stop session now</span>
        </button>
      </div>
    </div>
  );
}
