import React from 'react';
import { Terminal, Shield, User, Cpu } from 'lucide-react';
import type { SystemLog } from '../App';

interface SecurityLogsProps {
  logs: SystemLog[];
}

const SecurityLogs: React.FC<SecurityLogsProps> = ({ logs }) => {
  return (
    <div className="glass-panel" style={{ height: 'calc(100vh - 10rem)', display: 'flex', flexDirection: 'column' }}>
      <div className="glass-header">
        <Terminal size={18} />
        CENTRAL SECURITY LOGS [ENCRYPTED-DECODE-ON]
      </div>
      
      <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto' }}>
        {logs.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.3 }}>
            <Terminal size={48} />
            <div className="mono" style={{ marginTop: '1rem' }}>NO SYSTEM EVENTS RECORDED</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {logs.map((log) => (
              <div key={log.id} className="glass-panel" style={{ 
                padding: '1rem', 
                background: 'rgba(255,255,255,0.02)',
                borderLeft: `3px solid ${log.type === 'security' ? 'var(--critical)' : log.type === 'admin' ? 'var(--primary)' : 'var(--low)'}`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {log.type === 'security' ? <Shield size={14} className="text-critical" /> : 
                     log.type === 'admin' ? <User size={14} className="text-primary" /> : 
                     <Cpu size={14} className="text-low" />}
                    <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>[{log.timestamp}]</span>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{log.action}</span>
                  </div>
                  <span className="mono" style={{ fontSize: '0.65rem', opacity: 0.5 }}>PID: {log.id}</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                  {log.description}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ padding: '0.75rem 1.5rem', borderTop: '1px solid var(--border-glass)', background: 'rgba(56, 189, 248, 0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--primary)' }}>
          SEC_AUDIT_READY // SYNC_STATUS: OK
        </div>
        <div className="text-muted" style={{ fontSize: '0.7rem' }}>
          TOTAL EVENTS: {logs.length}
        </div>
      </div>
    </div>
  );
};

export default SecurityLogs;
