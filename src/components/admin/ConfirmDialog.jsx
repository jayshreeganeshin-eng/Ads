import React, { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export function ConfirmDialog({
  open,
  title = 'Confirm action',
  description = '',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  busy = false,
  onConfirm,
  onCancel
}) {
  const confirmBtnRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    confirmBtnRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !busy) {
        onCancel?.();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) {
          onCancel?.();
        }
      }}
    >
      <div
        className="modal-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
      >
        <div className="modal-head">
          <div className={`modal-icon ${danger ? 'modal-icon-danger' : ''}`} aria-hidden="true">
            <AlertTriangle size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 id="confirm-dialog-title" style={{ margin: 0 }}>{title}</h3>
          </div>
          <button
            type="button"
            className="inline-icon-btn"
            aria-label="Close dialog"
            disabled={busy}
            onClick={onCancel}
          >
            <X size={16} />
          </button>
        </div>
        {description ? (
          <p id="confirm-dialog-desc" className="modal-desc">
            {description}
          </p>
        ) : null}
        <div className="modal-actions">
          <button type="button" className="btn btn-sm" disabled={busy} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            ref={confirmBtnRef}
            type="button"
            className={`btn btn-sm ${danger ? 'btn-danger-solid' : 'btn-primary'}`}
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
