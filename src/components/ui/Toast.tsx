import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useCampusGuide } from '../../state/CampusGuideContext';

export const Toast: React.FC = () => {
  const { toast, dismissToast } = useCampusGuide();

  if (!toast) return null;

  const icon =
    toast.tone === 'success' ? (
      <CheckCircle2 size={18} color="#4ade80" />
    ) : toast.tone === 'warning' ? (
      <AlertTriangle size={18} color="#fbbf24" />
    ) : (
      <Info size={18} color="#60a5fa" />
    );

  return (
    <div className="toast-banner" role="status" aria-live="polite">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {icon}
        <span>{toast.message}</span>
      </div>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        style={{
          border: 'none',
          background: 'transparent',
          color: 'rgba(255,255,255,0.75)',
          padding: 4,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
};
