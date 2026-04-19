import React, { useState, useEffect } from 'react';
import { Database, Upload, FileText, PieChart as PieIcon, BarChart as BarIcon, Trash2, CheckCircle2, ShieldAlert, ShieldCheck, Info, Cpu, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import AssetRadar from './AssetRadar';

interface DataAnalyticsProps {
  onNotify: (msg: string, type?: any) => void;
  onLog: (action: string, desc: string, type?: any) => void;
  onThreatLevelChange: (level: number) => void;
}

interface BreachRecord {
  entity: string;
  year: string;
  records: number;
  method: string;
  type: string;
  risk_score: number;
  risk_category: 'Critical' | 'Moderate' | 'Low';
  mitigation: string;
}

const COLORS = ['#38bdf8', '#f43f5e', '#fbbf24', '#10b981', '#8b5cf6', '#f472b6'];

const DataAnalytics: React.FC<DataAnalyticsProps> = ({ onNotify, onLog, onThreatLevelChange }) => {
  const [data, setData] = useState<BreachRecord[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionProgress, setExtractionProgress] = useState(0);
  const [fileName, setFileName] = useState<string | null>(null);

  // Original Risk Logic from Prototype
  const computeRisk = (records: number, method: string, year: string) => {
    let score = 0;
    if (records > 1000000) score += 0.5;
    else if (records > 100000) score += 0.3;
    else if (records > 10000) score += 0.2;
    else score += 0.1;

    const m = method.toLowerCase();
    if (m.includes('hacked') || m.includes('unauthorized')) score += 0.4;
    else if (m.includes('poor security') || m.includes('accidental')) score += 0.3;
    else score += 0.1;

    try {
      if (parseInt(year) >= 2020) score += 0.1;
    } catch {}

    const riskScore = Math.min(Math.round(score * 100) / 100, 1.0);
    const category: BreachRecord['risk_category'] = riskScore >= 0.7 ? 'Critical' : riskScore >= 0.4 ? 'Moderate' : 'Low';
    
    const mitigation = category === 'Critical' ? "🚨 Block access to core systems; re-evaluate" :
                      category === 'Moderate' ? "⚠️ Increase audit frequency; train vendor" :
                      "✅ Maintain SLA; periodic monitoring";

    return { riskScore, category, mitigation };
  };

  const parseCSV = (text: string) => {
    const lines = text.split(/\r?\n/);
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const entityIdx = headers.findIndex(h => h.includes('entity') || h.includes('org'));
    const recordsIdx = headers.findIndex(h => h.includes('record') || h.includes('lost'));
    const methodIdx = headers.findIndex(h => h.includes('method') || h.includes('cause'));
    const yearIdx = headers.findIndex(h => h.includes('year') || h.includes('date'));
    const typeIdx = headers.findIndex(h => h.includes('type'));

    const records: BreachRecord[] = [];
    for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
        if (cols.length < 2) continue;

        const count = parseInt(cols[recordsIdx]?.replace(/,/g, '')) || 0;
        const method = cols[methodIdx] || 'Unknown';
        const year = cols[yearIdx]?.split('-')[0] || 'Unknown';
        const { riskScore, category, mitigation } = computeRisk(count, method, year);

        records.push({
            entity: cols[entityIdx] || 'Unknown',
            records: count,
            method: method,
            year: year,
            type: cols[typeIdx] || 'General',
            risk_score: riskScore,
            risk_category: category,
            mitigation: mitigation
        });
    }
    return records;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setIsExtracting(true);
      setExtractionProgress(0);
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        const parsedData = parseCSV(text);
        
        // Simulation of "Matrix-style" extraction
        let progress = 0;
        const interval = setInterval(() => {
          progress += 5;
          setExtractionProgress(progress);
          if (progress >= 100) {
            clearInterval(interval);
            setData(parsedData);
            setIsExtracting(false);
            
            const totalRisk = Math.round((parsedData.filter(d => d.risk_category === 'Critical').length / parsedData.length) * 100);
            onThreatLevelChange(Math.max(15, totalRisk));
            onNotify(`INTELLIGENCE EXTRACTION COMPLETE: ${parsedData.length} VECTORS IDENTIFIED`, 'success');
            onLog('DATA EXTRACTION', `Extracted intelligence from ${file.name}. Calculated global risk delta.`, 'admin');
          }
        }, 80);
      };
      reader.readAsText(file);
    }
  };

  const topBreaches = [...data].sort((a, b) => b.records - a.records).slice(0, 10);
  
  const riskDistribution = [
    { name: 'Critical', value: data.filter(d => d.risk_category === 'Critical').length },
    { name: 'Moderate', value: data.filter(d => d.risk_category === 'Moderate').length },
    { name: 'Low', value: data.filter(d => d.risk_category === 'Low').length },
  ];

  const methodDistribution = Object.entries(
    data.reduce((acc, curr) => {
      acc[curr.method] = (acc[curr.method] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5);

  const yearDistribution = Object.entries(
    data.reduce((acc, curr) => {
      if (curr.year !== 'Unknown') {
        acc[curr.year] = (acc[curr.year] || 0) + (curr.records / 1000000);
      }
      return acc;
    }, {} as Record<string, number>)
  ).map(([year, val]) => ({ year, val })).sort((a, b) => parseInt(a.year) - parseInt(b.year)).slice(-10);

  const radarData = [
    { subject: 'Automated Cranes', A: data.some(d => d.method.includes('Hacked')) ? 85 : 20, fullMark: 100 },
    { subject: 'Autonomous Drones', A: data.filter(d => d.risk_category === 'Critical').length > 5 ? 75 : 15, fullMark: 100 },
    { subject: 'Edge Gateways', A: data.some(d => d.records > 5000000) ? 90 : 25, fullMark: 100 },
    { subject: 'IoT Sensors', A: data.length > 20 ? 45 : 10, fullMark: 100 },
    { subject: 'Port Database', A: Math.min(data.length * 2, 95), fullMark: 100 },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minHeight: '100%' }}>
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          <ShieldAlert size={28} className="text-primary" />
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>CYBER-INTELLIGENCE SUITE</div>
            <div className="text-muted" style={{ fontSize: '0.8rem', letterSpacing: '0.05em' }}>AUTOMATED RISK CLASSIFICATION & MITIGATION ENGINE</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {data.length > 0 && (
            <button className="cyber-btn" onClick={() => { setData([]); setFileName(null); onThreatLevelChange(15); }} style={{ color: 'var(--critical)' }}>
               <Trash2 size={16} /> CLEAR SESSION
            </button>
          )}
          <label className="cyber-btn" style={{ background: 'var(--primary)', color: '#fff', border: 'none' }}>
            <Upload size={16} /> LOAD DATASET
            <input type="file" accept=".csv" onChange={handleFileUpload} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      {isExtracting ? (
        <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2rem' }}>
            <div style={{ position: 'relative', width: '200px', height: '2px', background: 'rgba(56, 189, 248, 0.1)', overflow: 'hidden', borderRadius: '2px' }}>
                <div style={{ position: 'absolute', height: '100%', background: 'var(--primary)', width: `${extractionProgress}%`, transition: 'width 0.1s' }} />
            </div>
            <div className="mono" style={{ fontSize: '0.85rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Loader2 className="animate-spin" size={16} /> 
                EXTRACTING INTELLIGENCE VECTORS: {extractionProgress}%
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%', maxWidth: '400px' }}>
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)', opacity: extractionProgress/(i*20 + 20) }}>
                        {`>> PARSING BLOCK 0x${Math.random().toString(16).substr(2, 4)}: ${Math.random() > 0.5 ? 'STRUCT_VALID' : 'DECODING_HEX'}...`}
                    </div>
                ))}
            </div>
        </div>
      ) : data.length === 0 ? (
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '3rem' }}>
                <Database size={48} className="text-muted" style={{ marginBottom: '1.5rem', opacity: 0.2 }} />
                <div style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '0.75rem' }}>AWAITING OPERATIONAL DATA</div>
                <div className="text-muted" style={{ fontSize: '0.85rem', maxWidth: '300px' }}>
                    Upload a CSV containing breach records to initiate risk classification and mitigation modeling.
                </div>
            </div>
            <AssetRadar data={[]} />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem' }}>
          {/* Column 1: Core Dashboard */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
             {/* Mitigation Centre */}
             <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <div className="glass-header" style={{ border: 'none', background: 'transparent', padding: 0, marginBottom: '1.5rem' }}>
                    <ShieldCheck size={18} /> MITIGATION ACTION CENTRE
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    {['Critical', 'Moderate'].map((cat) => (
                        <div key={cat} className="glass-panel" style={{ 
                            padding: '1rem', 
                            background: cat === 'Critical' ? 'rgba(239, 68, 68, 0.05)' : 'rgba(245, 158, 11, 0.05)',
                            borderColor: cat === 'Critical' ? 'var(--critical)' : 'var(--moderate)'
                        }}>
                             <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                {cat === 'Critical' ? <ShieldAlert size={18} className="text-critical" /> : <Info size={18} className="text-moderate" />}
                                <span style={{ fontWeight: 800, fontSize: '0.8rem' }}>{cat.toUpperCase()} ESCALATION</span>
                             </div>
                             <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-main)' }}>
                                {cat === 'Critical' ? "🚨 Block access to core systems; re-evaluate" : "⚠️ Increase audit frequency; train vendor"}
                             </div>
                             <div className="text-muted" style={{ fontSize: '0.65rem', marginTop: '0.75rem' }}>
                                AFFECTED ENTITIES: {data.filter(d => d.risk_category === cat).length}
                             </div>
                        </div>
                    ))}
                </div>
             </div>

             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <div className="glass-header" style={{ border: 'none', background: 'transparent', padding: 0, marginBottom: '1rem' }}>RECORDS BY YEAR</div>
                    <div style={{ height: '200px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={yearDistribution}>
                                <XAxis dataKey="year" tick={{fontSize: 10}} stroke="var(--text-muted)" />
                                <Bar dataKey="val" fill="var(--primary)" radius={[2, 2, 0, 0]} />
                                <Tooltip contentStyle={{background: '#060a11', border: '1px solid var(--border-glass)'}} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <div className="glass-header" style={{ border: 'none', background: 'transparent', padding: 0, marginBottom: '1rem' }}>RISK CLASSIFICATION</div>
                    <div style={{ height: '200px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={riskDistribution}>
                                <XAxis dataKey="name" tick={{fontSize: 10}} stroke="var(--text-muted)" />
                                <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                                    {riskDistribution.map((entry, index) => (
                                        <Cell key={index} fill={entry.name === 'Critical' ? 'var(--critical)' : entry.name === 'Moderate' ? 'var(--moderate)' : 'var(--low)'} />
                                    ))}
                                </Bar>
                                <Tooltip contentStyle={{background: '#060a11', border: '1px solid var(--border-glass)'}} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
             </div>

             <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <div className="glass-header" style={{ border: 'none', background: 'transparent', padding: 0, marginBottom: '1rem' }}>TOP 10 CRITICAL VECTORS</div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', opacity: 0.5, borderBottom: '1px solid var(--border-glass)' }}>
                                <th style={{ padding: '0.75rem' }}>ENTITY</th>
                                <th style={{ padding: '0.75rem' }}>RECORDS</th>
                                <th style={{ padding: '0.75rem' }}>RISK</th>
                                <th style={{ padding: '0.75rem' }}>CATEGORY</th>
                            </tr>
                        </thead>
                        <tbody>
                            {topBreaches.map((b, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td style={{ padding: '0.75rem', fontWeight: 600 }}>{b.entity}</td>
                                    <td style={{ padding: '0.75rem' }} className="mono">{(b.records/1000000).toFixed(1)}M</td>
                                    <td style={{ padding: '0.75rem' }} className="mono">{b.risk_score}</td>
                                    <td style={{ padding: '0.75rem' }}>
                                        <span style={{ 
                                            padding: '2px 8px', 
                                            borderRadius: '4px', 
                                            fontSize: '0.65rem', 
                                            background: b.risk_category === 'Critical' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                                            color: b.risk_category === 'Critical' ? 'var(--critical)' : 'var(--moderate)'
                                        }}>{b.risk_category.toUpperCase()}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
             </div>
          </div>

          {/* Column 2: Advanced Visuals */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <AssetRadar data={radarData} />
            
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div className="glass-header" style={{ border: 'none', background: 'transparent', padding: 0, marginBottom: '1rem' }}>METHOD DISTRIBUTION</div>
              <div style={{ height: '250px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={methodDistribution} innerRadius={60} outerRadius={80} dataKey="value" paddingAngle={5}>
                        {methodDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{background: '#060a11', border: '1px solid var(--border-glass)'}} />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(56, 189, 248, 0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                    <Cpu size={18} className="text-primary" />
                    <span style={{ fontWeight: 800 }}>INTELLIGENCE SUMMARY</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                        <span className="text-muted">Total Intelligence Vectors:</span>
                        <span className="mono">{data.length}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                        <span className="text-muted">Critical Risk Density:</span>
                        <span className="mono text-critical">{Math.round((data.filter(d => d.risk_category === 'Critical').length / data.length) * 100)}%</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                        <span className="text-muted">Dominant Vector:</span>
                        <span className="mono">{methodDistribution[0]?.name}</span>
                    </div>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataAnalytics;
