import React from 'react';
import { Settings, Shield, Lock, Wifi, AlertTriangle } from 'lucide-react';

interface NetworkConfigProps {
  protocols: {
    lockdown: boolean;
    firewall: boolean;
    intrusionDetection: boolean;
    vesselAuth: boolean;
    sensitivity: number;
  };
  setProtocols: React.Dispatch<React.SetStateAction<any>>;
  onLog: (action: string, description: string, type?: any) => void;
}

const NetworkConfig: React.FC<NetworkConfigProps> = ({ protocols, setProtocols, onLog }) => {
  const toggle = (key: string, label: string) => {
    const newVal = !((protocols as any)[key]);
    setProtocols((p: any) => ({ ...p, [key]: newVal }));
    onLog(`PROTOCOL CHANGE`, `${label} was manually ${newVal ? 'ENABLED' : 'DISABLED'} by admin.`, 'admin');
  };

  const handleSensitivity = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    setProtocols((p: any) => ({ ...p, sensitivity: val }));
  };

  const saveSensitivity = () => {
    onLog(`IDS SENSITIVITY UPDATED`, `Intrusion detection sensitivity set to ${protocols.sensitivity}%.`, 'admin');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', height: '100%' }}>
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="glass-header" style={{ marginBottom: '1.5rem', padding: 0, border: 'none', background: 'transparent' }}>
          <Wifi size={18} />
          CORE PROTOCOLS
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <ConfigToggle 
            label="Adaptive Firewall" 
            desc="Heuristic traffic filtering based on port activity"
            active={protocols.firewall} 
            onClick={() => toggle('firewall', 'Adaptive Firewall')} 
          />
          <ConfigToggle 
            label="Intrusion Detection (IDS)" 
            desc="Real-time monitoring of packet headers for signatures"
            active={protocols.intrusionDetection} 
            onClick={() => toggle('intrusionDetection', 'IDS')} 
          />
          <ConfigToggle 
            label="Vessel Auth V2" 
            desc="Cryptographic handshake for incoming merchant vessels"
            active={protocols.vesselAuth} 
            onClick={() => toggle('vesselAuth', 'Vessel Auth')} 
          />
          
          <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span className="mono" style={{ fontSize: '0.85rem' }}>IDS SENSITIVITY</span>
              <span className="text-primary mono" style={{ fontSize: '0.85rem' }}>{protocols.sensitivity}%</span>
            </div>
            <input 
              type="range" 
              min="0" max="100" 
              value={protocols.sensitivity} 
              onChange={handleSensitivity}
              onMouseUp={saveSensitivity}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              <span>PASSIVE</span>
              <span>PARANOID</span>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="glass-header" style={{ marginBottom: '1.5rem', padding: 0, border: 'none', background: 'transparent' }}>
          <Lock size={18} />
          ENCRYPTION & ACCESS
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '1rem', borderLeft: '3px solid var(--primary)' }}>
            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Global API Key rotation</div>
            <div className="text-muted" style={{ fontSize: '0.8rem', margin: '0.5rem 0' }}>Current cycle: 48 hours. Next rotation in 4h 12m.</div>
            <button className="cyber-btn" style={{ fontSize: '0.75rem' }}>FORCE ROTATION NOW</button>
          </div>

          <div className="glass-panel" style={{ padding: '1rem', borderLeft: '3px solid var(--moderate)' }}>
            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>SSL Termination Strategy</div>
            <div className="text-muted" style={{ fontSize: '0.8rem', margin: '0.5rem 0' }}>Edge-based decryption enabled. V3.1 Standard.</div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span className="mono text-low" style={{ fontSize: '0.7rem' }}>● TLS 1.3 ACTIVE</span>
              <span className="mono text-low" style={{ fontSize: '0.7rem' }}>● PERFECT FORWARD SECRECY</span>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(239, 68, 68, 0.05)', borderColor: 'var(--critical)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--critical)', marginBottom: '0.5rem' }}>
              <AlertTriangle size={18} />
              <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>DANGER ZONE</span>
            </div>
            <div className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '1rem' }}>
              Initiating "SCUTTLE" protocol will purge all session caches and invalidate all active tokens. Port throughput will drop to zero.
            </div>
            <button className="cyber-btn critical" style={{ width: '100%' }}>INITIATE GLOBAL PURGE</button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ConfigToggleProps {
  label: string;
  desc: string;
  active: boolean;
  onClick: () => void;
}

const ConfigToggle: React.FC<ConfigToggleProps> = ({ label, desc, active, onClick }) => {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{label}</div>
        <div className="text-muted" style={{ fontSize: '0.75rem' }}>{desc}</div>
      </div>
      <div 
        onClick={onClick}
        style={{ 
          width: '40px', height: '22px', 
          borderRadius: '11px', 
          background: active ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
          position: 'relative',
          cursor: 'pointer',
          transition: 'all 0.3s'
        }}
      >
        <div style={{ 
          position: 'absolute', 
          top: '2px', left: active ? '20px' : '2px', 
          width: '18px', height: '18px', 
          background: '#fff', borderRadius: '50%',
          transition: 'all 0.3s'
        }} />
      </div>
    </div>
  );
}

export default NetworkConfig;
