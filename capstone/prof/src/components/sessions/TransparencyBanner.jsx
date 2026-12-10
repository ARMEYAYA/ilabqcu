import React from 'react';
import Icon from '../Icon';

export default function TransparencyBanner() {
  return (
    <section className="rounded-xl bg-surface-container-low p-space-lg flex flex-col sm:flex-row items-center gap-space-lg shadow-sm">
      {/* Icon Tile */}
      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 select-none">
        <Icon name="desktop_windows" size={24} />
      </div>

      {/* Text Info - full width, no right-side badge */}
      <div className="flex flex-col flex-1 text-center sm:text-left">
        <h2 className="text-headline-sm text-on-surface font-semibold leading-snug">
          Live Connection Transparency
        </h2>
        <p className="text-body-sm text-on-surface-variant leading-relaxed mt-0.5">
          While someone is connected, a banner on your computer shows who it is. You can end any session at any time.
        </p>
      </div>
    </section>
  );
}
