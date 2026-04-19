import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Shield, LayoutDashboard, Terminal, Settings, Menu, Activity, Bell, Database, Sun, Moon, User, ChevronDown, AlertTriangle, Crosshair } from 'lucide-react';
import { initialVendors, mockThreatFeed, generateRandomThreat } from './data/mockData';
import type { ThreatEvent } from './data/mockData';
import type { VendorRiskData } from './utils/riskLogic';

// Components
import LiveThreatFeed from './components/LiveThreatFeed';
import VendorAnalytics from './components/VendorAnalytics';
import CyberTopology from './components/CyberTopology';
import IncidentResponsePanel from './components/IncidentResponsePanel';
import NotificationCenter from './components/NotificationCenter';
import SecurityLogs from './components/SecurityLogs';
import DataAnalytics from './components/DataAnalytics';
import NetworkConfig from './components/NetworkConfig';
import type { Notification } from './components/NotificationCenter';

export type TabId = 'operational' | 'data_analytics' | 'logs' | 'config';

export interface SystemLog {
  id: string;
  timestamp: string;
  action: string;
  description: string;
  type: 'security' | 'admin' | 'system' | 'file_upload';
}

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('operational');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isProfileOpen, setProfileOpen] = useState(false);
  const [vendors] = useState<VendorRiskData[]>(initialVendors);
  const [threats, setThreats] = useState<ThreatEvent[]>(mockThreatFeed);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([]);
  
  // Intelligence Suite State
  const [globalThreatLevel, setGlobalThreatLevel] = useState<number>(15); // 0-100

  const profileRef = useRef<HTMLDivElement>(null);

  // Security Protocols State
  const [protocols, setProtocols] = useState({
    lockdown: false,
    firewall: true,
    intrusionDetection: true,
    vesselAuth: false,
    sensitivity: 75
  });

  // Simulation of live threat updates
  useEffect(() => {
    const interval = setInterval(() => {
      setThreats(prev => [generateRandomThreat(), ...prev.slice(0, 14)]);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  // Close profile on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const addNotification = (message: string, type: Notification['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, message, type }]);
  };

  const addLog = (action: string, description: string, type: SystemLog['type'] = 'admin') => {
    const log: SystemLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      action,
      description,
      type
    };
    setSystemLogs(prev => [log, ...prev]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleSecurityAction = (action: string) => {
    if (action === 'LOCKDOWN') {
      const newState = !protocols.lockdown;
      setProtocols(p => ({ ...p, lockdown: newState }));
      addNotification(
        newState ? "CRITICAL: LOCKDOWN PROTOCOL INITIATED" : "SYSTEM RESTORED: LOCKDOWN DISENGAGED", 
        newState ? 'error' : 'success'
      );
      addLog(
        newState ? "SYSTEM LOCKDOWN" : "LOCKDOWN LIFTED",
        newState ? "All external gateways isolated via administrator override." : "Global traffic routing restored.",
        'security'
      );
    } else if (action === 'REVOKE_SSL') {
      addNotification("REVOKING VENDOR SSL CERTIFICATES...", 'warning');
      setTimeout(() => {
        addNotification("SSL CERTIFICATES REVOKED", 'error');
        addLog("SSL REVOCATION", "All third-party vendor SSL certificates invalidated.", 'security');
      }, 1500);
    } else if (action === 'ROTATE_API') {
      addNotification("ROTATING GLOBAL API ENCRYPTION KEYS...", 'info');
      setTimeout(() => {
        addNotification("API KEYS ROTATED SUCCESSFULLY", 'success');
        addLog("API KEY ROTATION", "Global encryption headers updated for all port API endpoints.", 'admin');
      }, 2000);
    }
  };

  return (
    <div className={theme === 'light' ? 'light-theme' : ''} style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: 'var(--bg-base)', color: 'var(--text-main)', transition: 'background 0.3s, color 0.3s' }}>
      <NotificationCenter notifications={notifications} onClose={removeNotification} />
      
      {/* Navbar */}
      <nav className="cyber-navbar" style={{ background: theme === 'light' ? 'rgba(255,255,255,0.8)' : 'rgba(6, 10, 17, 0.8)' }}>
        <div className="brand">
          <Shield className="brand-accent" size={28} />
          SMART<span className="brand-accent">DSS</span> <span style={{ fontSize: '0.8rem', opacity: 0.5, fontWeight: 400 }}>PORT CONTROL</span>
        </div>
        
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          {/* Enhanced Threat Level Indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 1rem', background: 'rgba(56, 189, 248, 0.05)', borderRadius: '4px', borderLeft: `2px solid ${globalThreatLevel > 70 ? 'var(--critical)' : 'var(--primary)'}` }}>
            <Activity size={14} className={globalThreatLevel > 70 ? 'text-critical' : 'text-primary'} />
            <span className="mono" style={{ fontSize: '0.7rem', letterSpacing: '0.1em' }}>THREAT_LEVEL: {globalThreatLevel}%</span>
          </div>

          <div 
            style={{ cursor: 'pointer', padding: '0.5rem', borderRadius: '50%', background: 'rgba(128,128,128,0.1)' }}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun size={18} className="text-primary" /> : <Moon size={18} className="text-primary" />}
          </div>

          <div style={{ position: 'relative' }} ref={profileRef}>
            <div 
              onClick={() => setProfileOpen(!isProfileOpen)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '4px 8px', borderRadius: '20px', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid var(--border-glass)' }}
            >
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: '#fff' }}>AC</div>
              <ChevronDown size={14} className="text-muted" />
            </div>

            {isProfileOpen && (
              <div className="glass-panel" style={{ position: 'absolute', top: '40px', right: 0, width: '220px', padding: '1rem', zIndex: 100, animation: 'slideInRight 0.2s ease-out' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff' }}>AC</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Ananth Chowdary</div>
                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>Traffic Manager</div>
                  </div>
                </div>
                <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                    <User size={14} /> Profile Settings
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar */}
        <aside className={`glass-panel`} style={{ 
          width: isSidebarOpen ? '260px' : '70px', 
          borderRight: '1px solid var(--border-glass)', 
          margin: '1.5rem 0 1.5rem 1.5rem',
          height: 'calc(100% - 3rem)',
          transition: 'width 0.3s ease'
        }}>
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
            <div 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}
            >
              <Menu size={20} />
              {isSidebarOpen && <span className="mono" style={{ fontSize: '0.8rem', letterSpacing: '0.1em' }}>MASTER_RASTER</span>}
            </div>

            <SidebarItem 
              icon={<LayoutDashboard size={20} />} 
              label="Operational View" 
              active={activeTab === 'operational'} 
              onClick={() => setActiveTab('operational')}
              showLabel={isSidebarOpen} 
            />
            <SidebarItem 
              icon={<Database size={20} />} 
              label="Intelligence Suite" 
              active={activeTab === 'data_analytics'} 
              onClick={() => setActiveTab('data_analytics')}
              showLabel={isSidebarOpen} 
            />
            <SidebarItem 
              icon={<Terminal size={20} />} 
              label="Security Logs" 
              active={activeTab === 'logs'} 
              onClick={() => setActiveTab('logs')}
              showLabel={isSidebarOpen} 
            />
            <SidebarItem 
              icon={<Settings size={20} />} 
              label="System Config" 
              active={activeTab === 'config'} 
              onClick={() => setActiveTab('config')}
              showLabel={isSidebarOpen} 
            />
            
            <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-glass)' }}>
              <div className="glass-panel" style={{ padding: '0.75rem', background: 'rgba(56, 189, 248, 0.02)', border: 'none' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className={`status-indicator status-${protocols.lockdown ? 'critical' : 'low'}`}></div>
                    {isSidebarOpen && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {protocols.lockdown ? 'LOCKDOWN ACTIVE' : 'NODE-ENCRYPTED'}
                    </span>}
                  </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Dynamic View Rendering */}
        <main style={{ flex: 1, padding: '1.5rem', overflowY: 'auto' }}>
          {activeTab === 'operational' && (
            <div className="grid-container">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <VendorAnalytics vendors={vendors} />
                <IncidentResponsePanel onAction={handleSecurityAction} protocols={protocols} />
              </div>
              <CyberTopology threatLevel={globalThreatLevel} protocols={protocols} />
              <LiveThreatFeed threats={threats} />
            </div>
          )}

          {activeTab === 'data_analytics' && (
            <DataAnalytics onNotify={addNotification} onLog={addLog} onThreatLevelChange={setGlobalThreatLevel} />
          )}

          {activeTab === 'logs' && (
            <SecurityLogs logs={systemLogs} />
          )}

          {activeTab === 'config' && (
            <NetworkConfig protocols={protocols} setProtocols={setProtocols} onLog={addLog} />
          )}
        </main>
      </div>
    </div>
  );
}

function SidebarItem({ icon, label, active = false, showLabel = true, onClick }: { icon: React.ReactNode, label: string, active?: boolean, showLabel?: boolean, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '1rem', 
        padding: '0.75rem 1rem', 
        borderRadius: '8px',
        background: active ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
        color: active ? 'var(--primary)' : 'var(--text-muted)',
        cursor: 'pointer',
        transition: 'all 0.2s',
        border: active ? '1px solid rgba(56, 189, 248, 0.2)' : '1px solid transparent'
      }}
    >
      {icon}
      {showLabel && <span style={{ fontSize: '0.9rem', fontWeight: active ? 600 : 400 }}>{label}</span>}
    </div>
  )
}

export default App;
