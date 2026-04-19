import React from 'react';
import { Power, Lock, Zap, RefreshCw } from 'lucide-react';

interface IncidentResponsePanelProps {
  onAction: (action: string) => void;
  protocols: {
    lockdown: boolean;
    firewall: boolean;
    intrusionDetection: boolean;
    vesselAuth: boolean;
  };
}

const IncidentResponsePanel: React.FC<IncidentResponsePanelProps> = ({ onAction, protocols }) => {
  return (
    <div className="glass-panel main-content">
      <div className="glass-header">
        <Zap size={18} />
        COMMAND & CONTROL
      </div>
      <div className="panel-content">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="glass-panel" style={{ 
            padding: '1rem', 
            borderLeft: `4px solid ${protocols.lockdown ? 'var(--critical)' : 'var(--low)'}`,
            transition: 'border-color 0.3s ease'
          }}>
            <div style={{ 
              fontWeight: 600, 
              marginBottom: '0.25rem', 
              color: protocols.lockdown ? 'var(--critical)' : 'var(--text-main)' 
            }}>
              {protocols.lockdown ? 'EMERGENCY LOCKDOWN ACTIVE' : 'MASSIVE DATA EXFILTRATION'}
            </div>
            <div className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '1rem' }}>
              {protocols.lockdown 
                ? "Terminal 4 Gateway Isolated. All traffic blocked by administrator." 
                : "Detected on Terminal 4 Gateway. High confidence match for known hacker signature."}
            </div>
            <button 
              className={`cyber-btn ${protocols.lockdown ? '' : 'critical'}`} 
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => onAction('LOCKDOWN')}
            >
              <Power size={16} /> {protocols.lockdown ? 'RESTORE SYSTEM' : 'EMERGENCY LOCKDOWN'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <button className="cyber-btn" onClick={() => onAction('REVOKE_SSL')}>
              <Lock size={14} /> REVOKE SSL
            </button>
            <button className="cyber-btn" onClick={() => onAction('ROTATE_API')}>
              <RefreshCw size={14} /> ROTATE API
            </button>
          </div>

          <div className="glass-panel" style={{ padding: '1rem', marginTop: '1rem' }}>
            <div className="glass-header" style={{ padding: '0 0 0.75rem 0', border: 'none', background: 'transparent', fontSize: '0.75rem' }}>
              ACTIVE PROTOCOLS
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>Adaptive Firewall</span>
                <span className={protocols.firewall ? "text-low" : "text-critical"} style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                  {protocols.firewall ? 'ENABLED' : 'DISABLED'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>Intrusion Detection</span>
                <span className={protocols.intrusionDetection ? "text-low" : "text-critical"} style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                  {protocols.intrusionDetection ? 'MONITORING' : 'OFFLINE'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>Vessel Auth V2</span>
                <span className={protocols.lockdown ? "text-critical" : "text-moderate"} style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                  {protocols.lockdown ? 'BLOCKED' : 'OVERRIDE'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncidentResponsePanel;
