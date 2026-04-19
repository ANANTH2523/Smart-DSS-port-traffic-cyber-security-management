import { computeVendorRisk } from '../utils/riskLogic';
import type { VendorRiskData } from '../utils/riskLogic';

export interface ThreatEvent {
  id: string;
  timestamp: string;
  entity: string;
  type: string;
  severity: 'Low' | 'Moderate' | 'Critical';
  description: string;
}

export const initialVendors: VendorRiskData[] = [
  computeVendorRisk("Maersk LogistX API", 0.85, 0, 8),
  computeVendorRisk("NeoCargo Manifests", 0.45, 2, 5),
  computeVendorRisk("SafeMarine IoT", 0.6, 1, 3),
  computeVendorRisk("GlobalPort Cranes", 0.2, 4, 12),
  computeVendorRisk("OceanFreight Comm", 0.9, 0, 2),
];

export const mockThreatFeed: ThreatEvent[] = [
  {
    id: "TH-001",
    timestamp: new Date(Date.now() - 50000).toISOString(),
    entity: "GlobalPort Cranes",
    type: "Unusual Traffic",
    severity: "Critical",
    description: "Suspicious outbound payload size detected from Crane telemetry API."
  },
  {
    id: "TH-002",
    timestamp: new Date(Date.now() - 150000).toISOString(),
    entity: "NeoCargo Manifests",
    type: "Auth Failure",
    severity: "Moderate",
    description: "Multiple failed JWT validations from unlisted IP range."
  },
  {
    id: "TH-003",
    timestamp: new Date(Date.now() - 300000).toISOString(),
    entity: "Maersk LogistX API",
    type: "Routine Scan",
    severity: "Low",
    description: "Automated vulnerability scan completed. Integrity nominal."
  }
];

export const generateRandomThreat = (): ThreatEvent => {
  const vendors = ["Vessel Alpha-9", "Port Firewall Gateway", "NeoCargo Manifests", "Drone Security Feed", "GlobalPort Cranes"];
  const types = ["DDoS Attempt", "Auth Failure", "Malware Signature", "Data Exfiltration Attempt", "Routine Check"];
  const severities: ('Low' | 'Moderate' | 'Critical')[] = ["Low", "Low", "Moderate", "Critical"];
  
  const entity = vendors[Math.floor(Math.random() * vendors.length)];
  const type = types[Math.floor(Math.random() * types.length)];
  const severity = severities[Math.floor(Math.random() * severities.length)];
  
  return {
    id: `TH-${Math.floor(Math.random() * 10000)}`,
    timestamp: new Date().toISOString(),
    entity,
    type,
    severity,
    description: `${type} logged at edge router connected to ${entity}.`
  };
};
