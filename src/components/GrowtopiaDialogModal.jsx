import React from 'react';
import { AlertTriangle, Info, AlertOctagon, XCircle } from 'lucide-react';

export default function GrowtopiaDialogModal({
  isOpen,
  title = "Growtopia System",
  message,
  onClose,
  type = "warning" // 'warning' | 'error' | 'info'
}) {
  if (!isOpen || !message) return null;

  const getIcon = () => {
    switch (type) {
      case 'error':
        return <XCircle size={32} color="#ef4444" />;
      case 'info':
        return <Info size={32} color="#38bdf8" />;
      case 'warning':
      default:
        return <AlertTriangle size={32} color="#fbbf24" />;
    }
  };

  return (
    <div className="gt-dialog-overlay" onClick={onClose}>
      <div className="gt-dialog-box" onClick={(e) => e.stopPropagation()}>
        {/* Growtopia Style Title Header */}
        <div className="gt-dialog-header">
          <div className="gt-dialog-title">
            <span className="gt-bubble-dot" />
            <span>{title}</span>
          </div>
          <button className="gt-dialog-close" onClick={onClose}>✕</button>
        </div>

        {/* Growtopia Dialog Body */}
        <div className="gt-dialog-body">
          <div className="gt-dialog-icon">
            {getIcon()}
          </div>
          <div className="gt-dialog-content">
            <div className="gt-message-bubble">
              <p className="gt-message-text">{message}</p>
            </div>
          </div>
        </div>

        {/* Growtopia Style Action Footer */}
        <div className="gt-dialog-footer">
          <button className="gt-btn-ok" onClick={onClose}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
