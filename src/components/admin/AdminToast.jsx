import React, { useEffect } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react';

export function AdminToast({ notice, onDismiss }) {
  useEffect(() => {
    if (!notice?.text || notice.type === 'error') return undefined;
    const timer = setTimeout(() => {
      onDismiss?.();
    }, 6500);
    return () => clearTimeout(timer);
  }, [notice, onDismiss]);

  if (!notice?.text) return null;

  const isError = notice.type === 'error';
  const isWarn = notice.type === 'warn';
  const Icon = isError ? AlertCircle : isWarn ? AlertTriangle : CheckCircle2;

  return (
    <div
      className={`alert alert-dismissible admin-toast alert-${isError ? 'error' : isWarn ? 'warn' : 'success'}`}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
    >
      <div className="admin-toast-body">
        <Icon size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
        <span>{notice.text}</span>
      </div>
      <button
        type="button"
        className="inline-icon-btn"
        aria-label="Dismiss notification"
        onClick={onDismiss}
      >
        <X size={15} />
      </button>
    </div>
  );
}
