import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Crosshair } from 'lucide-react';

interface AssetRadarProps {
  data: any[];
}

const AssetRadar: React.FC<AssetRadarProps> = ({ data }) => {
  // If no data, show default baseline risk
  const baselineData = [
    { subject: 'Automated Cranes', A: 20, fullMark: 100 },
    { subject: 'Autonomous Drones', A: 15, fullMark: 100 },
    { subject: 'Edge Gateways', A: 25, fullMark: 100 },
    { subject: 'IoT Sensors', A: 10, fullMark: 100 },
    { subject: 'Port Database', A: 30, fullMark: 100 },
  ];

  const radarData = data.length > 0 ? data : baselineData;

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="glass-header" style={{ border: 'none', background: 'transparent', padding: 0, marginBottom: '1.5rem' }}>
        <Crosshair size={18} /> ASSET VULNERABILITY RADAR
      </div>
      
      <div style={{ flex: 1, minHeight: '300px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
            <PolarGrid stroke="rgba(56, 189, 248, 0.2)" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 8 }} />
            <Radar
              name="Risk Index"
              dataKey="A"
              stroke="var(--primary)"
              fill="var(--primary)"
              fillOpacity={0.3}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(56, 189, 248, 0.05)', borderRadius: '4px' }}>
        <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--primary)', marginBottom: '0.25rem' }}>SYSTEM_STATUS: MONITORING</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Assets with Risk Index {'>'} 60 require immediate firewall isolation.
        </div>
      </div>
    </div>
  );
};

export default AssetRadar;
