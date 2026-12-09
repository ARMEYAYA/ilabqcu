import React from 'react';
import Icon from '../Icon';
import { REMOTE_SUPPORT_COPY } from '../constants/remoteSupportCopy';

export default function PrivacyStandardsCard() {
  return (
    <section className="rounded-xl bg-surface-container-low p-space-xl shadow-sm flex flex-col md:flex-row items-start gap-space-lg select-none">
      {/* 48px Info Icon Tile */}
      <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-secondary-container/20 text-secondary shrink-0 mt-0.5">
        <Icon name="info" size={28} />
      </div>

      {/* Content */}
      <div className="flex flex-col gap-space-sm flex-1">
        <h3 className="text-headline-sm text-on-surface font-semibold leading-snug">
          How remote support works
        </h3>

        <div className="flex flex-col gap-space-xs text-body-default text-on-surface-variant">
          {REMOTE_SUPPORT_COPY.map((line) => <div key={line} className="flex items-start gap-space-xs">
            <Icon name="check_circle" size={16} className="text-tertiary shrink-0 mt-1" />
            <span>{line}</span>
          </div>)}
        </div>

        {/* Muted line under */}
        <p className="text-body-sm text-outline mt-space-xs">
          Only computers that are online with the remote support agent can be connected to.
        </p>
      </div>
    </section>
  );
}
