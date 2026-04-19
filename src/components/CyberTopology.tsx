import React, { useMemo } from 'react';
import { Server, Database, Wifi, Globe, Smartphone, ShieldAlert, Zap, Cpu } from 'lucide-react';

interface Node {
  id: string;
  label: string;
  icon: React.ReactNode;
  x: number;
  y: number;
  type: 'core' | 'edge' | 'external';
  status: 'online' | 'warning' | 'critical' | 'offline';
}

interface Link {
  from: string;
  to: string;
  active: boolean;
}

interface CyberTopologyProps {
  threatLevel: number;
  protocols: {
    lockdown: boolean;
    firewall: boolean;
    vesselAuth: boolean;
    intrusionDetection: boolean;
    sensitivity: number;
  };
}

const CyberTopology: React.FC<CyberTopologyProps> = ({ threatLevel, protocols }) => {
  const nodes: Node[] = useMemo(() => [
    // Core Nodes (Centered)
    { id: 'core_db', label: 'PORT_DATABASE', icon: <Database size={16} />, x: 50, y: 50, type: 'core', status: threatLevel > 80 ? 'critical' : 'online' },
    { id: 'core_cmd', label: 'CMD_CMD_SERVER', icon: <Server size={16} />, x: 50, y: 35, type: 'core', status: protocols.lockdown ? 'warning' : 'online' },
    
    // Edge Nodes (Inner Ring)
    { id: 'edge_crane_a', label: 'PIER_A_CRANES', icon: <Cpu size={16} />, x: 30, y: 45, type: 'edge', status: 'online' },
    { id: 'edge_crane_b', label: 'PIER_B_CRANES', icon: <Cpu size={16} />, x: 70, y: 45, type: 'edge', status: 'online' },
    { id: 'edge_iot', label: 'IOT_GATEWAY', icon: <Wifi size={16} />, x: 50, y: 65, type: 'edge', status: threatLevel > 50 ? 'warning' : 'online' },
    
    // External Nodes (Outer Ring)
    { id: 'ext_vendor', label: 'VENDOR_API_CLUSTER', icon: <Globe size={16} />, x: 20, y: 25, type: 'external', status: !protocols.firewall ? 'critical' : 'online' },
    { id: 'ext_web', label: 'GLOBAL_WEB', icon: <Globe size={16} />, x: 80, y: 25, type: 'external', status: protocols.lockdown ? 'offline' : 'online' },
  ], [threatLevel, protocols]);

  const links: Link[] = [
    { from: 'ext_vendor', to: 'core_cmd', active: protocols.firewall },
    { from: 'ext_web', to: 'core_cmd', active: !protocols.lockdown },
    { from: 'core_cmd', to: 'core_db', active: true },
    { from: 'core_cmd', to: 'edge_crane_a', active: true },
    { from: 'core_cmd', to: 'edge_crane_b', active: true },
    { from: 'core_db', to: 'edge_iot', active: true },
  ];

  return (
    <div className="glass-panel" style={{ flex: 2, position: 'relative', overflow: 'hidden', padding: '1rem', background: 'rgba(6,10,17,0.4)' }}>
      <div className="glass-header" style={{ border: 'none', background: 'transparent', padding: 0 }}>
        <Zap size={18} className="text-primary" /> NETWORK_CYBER_TOPOLOGY (LOGICAL)
      </div>

      <svg width="100%" height="100%" viewBox="0 0 100 100" style={{ minHeight: '400px' }}>
        {/* Connection Lines */}
        {links.map((link, i) => {
          const fromNode = nodes.find(n => n.id === link.from)!;
          const toNode = nodes.find(n => n.id === link.to)!;
          return (
            <g key={i}>
              <line
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                stroke={link.active ? 'var(--primary)' : 'rgba(255,255,255,0.1)'}
                strokeWidth={0.3}
                strokeDasharray={link.active && threatLevel > 40 ? "1 1" : "none"}
                className={link.active && threatLevel > 40 ? "pulse" : ""}
                style={{ opacity: link.active ? 0.3 : 0.1 }}
              />
              {link.active && threatLevel > 60 && (
                <circle r={0.5} fill="var(--critical)">
                  <animateMotion
                    dur="3s"
                    repeatCount="indefinite"
                    path={`M ${fromNode.x} ${fromNode.y} L ${toNode.x} ${toNode.y}`}
                  />
                </circle>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map(node => (
          <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
            <circle 
              r={4} 
              fill="rgba(6,10,17,0.8)" 
              stroke={
                node.status === 'critical' ? 'var(--critical)' : 
                node.status === 'warning' ? 'var(--moderate)' : 
                node.status === 'offline' ? 'rgba(128,128,128,0.5)' : 
                'var(--primary)'
              }
              strokeWidth={0.5}
              style={{ filter: node.status !== 'online' ? 'drop-shadow(0 0 5px var(--critical))' : '' }}
            />
            {node.status === 'critical' && (
              <circle r={5} fill="none" stroke="var(--critical)" strokeWidth={0.2}>
                <animate attributeName="r" from="4" to="8" dur="1.5s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.5" to="0" dur="1.5s" repeatCount="indefinite" />
              </circle>
            )}
            <foreignObject x="-2.5" y="-2.5" width="5" height="5">
              <div style={{ color: node.status === 'offline' ? 'rgba(128,128,128,0.5)' : 'var(--text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                {node.icon}
              </div>
            </foreignObject>
            <text 
              y="7" 
              textAnchor="middle" 
              fontSize="1.8" 
              className="mono"
              fill={node.status === 'offline' ? 'rgba(128,128,128,0.5)' : 'var(--text-muted)'}
              style={{ letterSpacing: '0.05em' }}
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>

      <div style={{ position: 'absolute', bottom: '1.5rem', right: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div className="glass-panel" style={{ padding: '0.5rem', background: 'rgba(56, 189, 248, 0.05)', border: 'none' }}>
           <div className="mono" style={{ fontSize: '0.6rem', color: 'var(--primary)' }}>CYBER_POSTURE: {threatLevel > 70 ? 'CRITICAL_RISK' : 'OPTIMAL'}</div>
           <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Lateral movement monitoring enabled.</div>
        </div>
      </div>
    </div>
  );
};

export default CyberTopology;
