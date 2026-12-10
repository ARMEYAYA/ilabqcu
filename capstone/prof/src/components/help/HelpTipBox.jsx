import React from 'react';
import Icon from '../Icon';

export default function HelpTipBox() {
  return (
    <div className="p-space-md rounded-xl bg-surface-container-lowest/80 flex items-start gap-space-sm mt-space-sm select-none">
      <Icon name="info" size={20} className="text-primary shrink-0 mt-0.5" />
      <p className="text-body-sm text-on-surface-variant leading-relaxed">
        Any IT person who wants to control your device needs your permission first. Requests from Technicians are approved by an IT Admin before they reach you. A banner on your device shows who is connected, and you can end the session at any time. See My Remote Session History for every connection.
      </p>
    </div>
  );
}
