import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full bg-surface-container-lowest shadow-footer select-none">
      <div className="max-w-7xl mx-auto px-margin py-space-lg flex items-center justify-between text-body-sm text-on-surface-variant">
        {/* Left */}
        <div className="flex items-center gap-space-sm">
          <span>VISTA-NET Employee Portal</span>
          <span className="text-outline-variant">•</span>
          <span>Victoria Sports Tower Network Operations</span>
        </div>

        {/* Right */}
        <div className="text-code-sm text-outline tracking-wider font-code">
          SYS_OK • NOC v2.4.1
        </div>
      </div>
    </footer>
  );
}
