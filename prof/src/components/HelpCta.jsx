import React from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon';

export default function HelpCta({
  title = "Need help from IT?",
  subtitle = "Send a help request and follow its status and replies.",
  buttonText = "New help request",
  onClick,
  className = ""
}) {
  const navigate = useNavigate();

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
    } else {
      navigate('/employee/help-requests', { state: { openDrawer: true } });
    }
  };

  return (
    <div
      className={`w-full bg-surface-container rounded-xl p-space-xl flex flex-col sm:flex-row sm:items-center justify-between gap-space-lg shadow-md ${className}`}
    >
      {/* Left side: Icon + Texts */}
      <div className="flex items-center gap-space-md">
        <Icon name="help" size={28} className="text-primary shrink-0" />
        <div className="flex flex-col">
          <h3 className="text-headline-md text-on-surface font-semibold leading-snug">
            {title}
          </h3>
          <p className="text-body-default text-on-surface-variant mt-0.5 leading-normal">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right side: Button with add icon */}
      <button
        type="button"
        onClick={handleClick}
        className="h-11 px-space-xl py-space-sm bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-lg text-body-medium font-semibold flex items-center justify-center gap-space-xs transition-all shrink-0 self-start sm:self-center shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Icon name="add" size={18} />
        <span>{buttonText}</span>
      </button>
    </div>
  );
}
