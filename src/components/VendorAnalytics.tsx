import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ShieldCheck, TrendingUp } from 'lucide-react';
import type { VendorRiskData } from '../utils/riskLogic';

interface VendorAnalyticsProps {
  vendors: VendorRiskData[];
}

const VendorAnalytics: React.FC<VendorAnalyticsProps> = ({ vendors }) => {
  const chartData = vendors.map(v => ({
    name: v.vendorName.substring(0, 10),
    risk: v.riskScore,
    category: v.riskCategory
  }));

  const getBarColor = (category: string) => {
    if (category === 'Critical') return 'var(--critical)';
    if (category === 'Moderate') return 'var(--moderate)';
    return 'var(--low)';
  };

  return (
    <div className="glass-panel main-content">
      <div className="glass-header">
        <TrendingUp size={18} />
        VENDOR RISK ANALYTICS
      </div>
      <div className="panel-content">
        <div style={{ height: '250px', marginBottom: '2rem' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis 
                dataKey="name" 
                stroke="var(--text-muted)" 
                fontSize={10}
                tick={{ fill: 'var(--text-muted)' }}
              />
              <YAxis 
                stroke="var(--text-muted)" 
                fontSize={10}
                tick={{ fill: 'var(--text-muted)' }}
              />
              <Tooltip 
                contentStyle={{ 
                  background: 'var(--bg-base)', 
                  border: '1px solid var(--border-glass)',
                  borderRadius: '8px',
                  color: 'var(--text-main)'
                }}
              />
              <Bar dataKey="risk">
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBarColor(entry.category)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-panel" style={{ border: 'none', background: 'rgba(0,0,0,0.2)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-glass)' }}>
                <th style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>VENDOR</th>
                <th style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>RISK</th>
                <th style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {vendors.map((vendor) => (
                <tr key={vendor.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 500 }}>{vendor.vendorName}</td>
                  <td className="mono" style={{ padding: '0.75rem' }}>{vendor.riskScore}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span className={`text-${vendor.riskCategory.toLowerCase()}`} style={{ fontWeight: 600 }}>
                      {vendor.riskCategory}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VendorAnalytics;
