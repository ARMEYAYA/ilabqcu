import React, { useState, useEffect } from 'react';
import Icon from './Icon';

export default function PendingAccessRequest({
  reqId = "REQ #4819",
  requester = { name: "IT Admin Maria", role: "Admin" },
  mode = "control", // 'control' | 'view'
  adminApproved = false,
  reason = "Audio device driver failed during Teams meeting. Need to run diagnostic script and restart audio service.",
  onAllowSingle,
  onDeny,
  onExpire,
  className = ""
}) {
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [isExpired, setIsExpired] = useState(false);
  const [isFading, setIsFading] = useState(false);
  const isTechnician = requester.role === 'Technician';
  const requesterAction = 'wants to control your computer';
  const displayRequester = isTechnician
    ? `IT Technician ${requester.name.replace(/^IT Technician\s+/, '')}`
    : requester.name;

  // Countdown timer
  useEffect(() => {
    if (isExpired) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isExpired]);

  // Fade out after 5 seconds of expiry
  useEffect(() => {
    if (isExpired) {
      const timer = setTimeout(() => {
        setIsFading(true);
        setTimeout(() => {
          if (onExpire) onExpire();
        }, 1000);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isExpired, onExpire]);

  const formatCountdown = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div
      className={`relative overflow-hidden w-full bg-surface-container rounded-xl p-space-xl shadow-xl transition-all duration-1000 ${
        isFading ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100'
      } ${className}`}
    >
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-primary via-primary-container to-tertiary" />

      {/* Header Row */}
      <div className="flex items-start justify-between gap-space-md">
        <div className="flex items-start gap-space-md">
          {/* Violet tile */}
          <div className="w-10 h-10 rounded-xl bg-secondary-container/30 text-secondary flex items-center justify-center shrink-0 mt-0.5 select-none">
            <Icon name="screen_share" size={22} />
          </div>

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2 select-none">
              <span className="text-secondary text-label-caps uppercase tracking-wider font-semibold">
                PENDING ACCESS REQUEST
              </span>
              {isTechnician && adminApproved && (
                <span className="inline-flex items-center gap-1 bg-secondary-container/40 text-secondary px-space-sm py-0.5 rounded-full text-label-caps font-semibold">
                  <Icon name="check_circle" size={14} />
                  Approved by Admin
                </span>
              )}
              <span className="text-outline text-xs">•</span>
              <span className="text-code-sm text-outline font-code">
                {isExpired
                  ? 'Request expired'
                  : `Requested just now - expires in ${formatCountdown(secondsLeft)}`}
              </span>
            </div>

            <h2 className="text-on-surface font-semibold text-headline-md sm:text-[22px] leading-tight mt-0.5">
              {displayRequester} {requesterAction}
            </h2>
          </div>
        </div>

        {/* Top-Right Pill */}
        <div className="flex items-center gap-1.5 bg-surface-container-lowest px-space-md py-0.5 rounded-full text-code-sm font-code text-outline shrink-0 select-none">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-container" />
          <span className="uppercase tracking-wider">{reqId}</span>
        </div>
      </div>

      {/* Reason Box */}
      <div className="mt-space-md mb-space-lg bg-surface-container-lowest rounded-lg p-space-md flex items-start gap-space-md">
        <Icon name="support_agent" size={20} className="text-primary-container shrink-0 mt-0.5" />
        <div className="flex flex-col">
          <span className="text-label-caps text-outline uppercase tracking-wider font-semibold mb-1">
            REASON FROM IT
          </span>
          <p className="text-body-default text-on-surface font-light leading-relaxed">
            "{reason}"
          </p>
        </div>
      </div>

      {/* Action Row */}
      {isExpired ? (
        <div className="flex items-center gap-space-sm bg-surface-container-high px-space-md py-space-sm rounded-lg text-outline text-body-default select-none animate-fadeIn">
          <Icon name="schedule" size={18} />
          <span>
            {isTechnician
              ? 'No answer - request expired. The Technician must ask an IT Admin again.'
              : 'No answer - request expired'}
          </span>
        </div>
      ) : (
        <div className="flex flex-col gap-space-xs">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-space-md">
            {/* Left Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-space-sm">
              {/* Primary Button */}
              <button
                type="button"
                onClick={() => onAllowSingle && onAllowSingle(mode)}
                aria-describedby="permission-session-details"
                className="w-full sm:w-[260px] h-11 bg-primary-container hover:opacity-95 text-on-primary-container font-semibold text-headline-sm rounded-lg flex items-center justify-center gap-space-sm shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Icon name="check_circle" size={20} />
                <span>Allow</span>
              </button>
            </div>

            {/* Far Right: Ghost Deny */}
            <button
              type="button"
              onClick={onDeny}
              aria-describedby="permission-deny-details"
              className="h-11 px-space-xl bg-surface-container-high hover:bg-error-container/20 rounded-lg flex items-center justify-center gap-space-xs text-error font-medium text-body-default transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
            >
              <Icon name="block" size={18} className="text-error" />
              <span>Deny</span>
            </button>
          </div>

          <div className="bg-surface-container-lowest rounded-lg p-space-md text-body-sm text-on-surface-variant mt-space-xs space-y-space-xs">
            <p><Icon name="info" size={16} className="inline mr-2" />Control: IT can move the mouse and type on your computer.</p>
            <p id="permission-session-details"><Icon name="check_circle" size={16} className="inline mr-2" />Allow this session only: access ends when the session ends.</p>
            <p id="permission-deny-details"><Icon name="block" size={16} className="inline mr-2" />Deny: nothing starts{isTechnician ? '. The Technician must ask an IT Admin again.' : ', and IT is told you said no.'}</p>
            {isTechnician && <p><Icon name="verified_user" size={16} className="inline mr-2" />An IT Admin already approved this request. Your permission is also required.</p>}
            <p><Icon name="desktop_windows" size={16} className="inline mr-2" />A banner on your computer always shows who is connected, and you can end the session at any time.</p>
          </div>
        </div>
      )}
    </div>
  );
}
