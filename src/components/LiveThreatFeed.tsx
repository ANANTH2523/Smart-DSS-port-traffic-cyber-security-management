import React from 'react';
import { Activity, ShieldAlert, ShieldCheck, Shield } from 'lucide-react';
import type { ThreatEvent } from '../data/mockData';

interface LiveThreatFeedProps {
  threats: ThreatEvent[];
}

const LiveThreatFeed: React.FC<LiveThreatFeedProps> = ({ threats }) => {
  return (
    <div className="glass-panel main-content" style={{ maxHeight: '100%' }}>
      <div className="glass-header">
        <Activity size={18} />
        LIVE THREAT INTELLIGENCE
      </div>
      <div className="panel-content">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {threats.map((threat) => (
            <div key={threat.id} className="feed-item glass-panel" style={{ padding: '0.75rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="mono text-muted" style={{ fontSize: '0.7rem' }}>
                  {new Date(threat.timestamp).toLocaleTimeString()}
                </span>
                <span className={`status-indicator status-${threat.severity.toLowerCase()}`}></span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                {threat.severity === 'Critical' ? (
                  <ShieldAlert className="text-critical" size={20} />
                ) : threat.severity === 'Moderate' ? (
                  <Shield className="text-moderate" size={20} />
                ) : (
                  <ShieldCheck className="text-low" size={20} />
                )}
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{threat.type}</div>
                  <div className="text-primary" style={{ fontSize: '0.8rem', marginBottom: '0.25rem' }}>{threat.entity}</div>
                  <div className="text-muted" style={{ lineHeight: 1.4 }}>{threat.description}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LiveThreatFeed;
