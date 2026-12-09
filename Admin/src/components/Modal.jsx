import { useEffect } from 'react';
import { IconX } from './Icons.jsx';

export default function Modal({ open, title, headerExtra, onClose, children, footer, wide = false, alert = false, hideClose = false }) {
  useEffect(() => {
    if (!open) {
      return undefined;
    }
    function handleKey(e) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className={`modal-card ${wide ? 'modal-wide' : ''} ${alert ? 'modal-alert' : ''}`} onClick={(e) => e.stopPropagation()}>
        {!alert ? (
          <div className="modal-header">
            <div className="modal-title-group">
              <h3 className="modal-title">{title}</h3>
              {headerExtra}
            </div>
            {!hideClose ? (
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
                <IconX size={18} />
              </button>
            ) : null}
          </div>
        ) : null}
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-footer">{footer}</div> : null}
      </div>
    </div>
  );
}
