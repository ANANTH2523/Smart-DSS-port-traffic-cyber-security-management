import React, { useEffect } from 'react';
import { X, Info, AlertTriangle, ShieldCheck } from 'lucide-react';

export interface Notification {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
}

interface NotificationCenterProps {
  notifications: Notification[];
  onClose: (id: string) => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ notifications, onClose }) => {
  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      pointerEvents: 'none'
    }}>
      {notifications.map((n) => (
        <NotificationItem key={n.id} notification={n} onClose={onClose} />
      ))}
    </div>
  );
};

const NotificationItem: React.FC<{ notification: Notification; onClose: (id: string) => void }> = ({ notification, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => onClose(notification.id), 5000);
    return () => clearTimeout(timer);
  }, [notification.id, onClose]);

  const config = {
    info: { icon: <Info size={18} />, color: 'var(--primary)', bg: 'rgba(56, 189, 248, 0.1)' },
    warning: { icon: <AlertTriangle size={18} />, color: 'var(--moderate)', bg: 'rgba(245, 158, 11, 0.1)' },
    success: { icon: <ShieldCheck size={18} />, color: 'var(--low)', bg: 'rgba(16, 185, 129, 0.1)' },
    error: { icon: <AlertTriangle size={18} />, color: 'var(--critical)', bg: 'rgba(239, 68, 68, 0.1)' },
  }[notification.type];

  return (
    <div className="glass-panel" style={{
      padding: '12px 16px',
      minWidth: '280px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      background: config.bg,
      borderColor: config.color,
      pointerEvents: 'auto',
      animation: 'slideInRight 0.3s ease-out',
      position: 'relative'
    }}>
      <div style={{ color: config.color }}>{config.icon}</div>
      <div style={{ flex: 1, fontSize: '0.85rem' }}>{notification.message}</div>
      <button 
        onClick={() => onClose(notification.id)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
      >
        <X size={14} />
      </button>
    </div>
  );
};

export default NotificationCenter;
