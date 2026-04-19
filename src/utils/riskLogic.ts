export type RiskCategory = 'Critical' | 'Moderate' | 'Low';

export interface VendorRiskData {
  id: string;
  vendorName: string;
  complianceScore: number;
  numIncidents: number;
  criticalAssetsLinked: number;
  riskScore: number;
  riskCategory: RiskCategory;
  mitigationAction: string;
}

export function computeVendorRisk(
  vendorName: string,
  complianceScore: number,
  numIncidents: number,
  criticalAssets: number
): VendorRiskData {
  let score = 0;
  
  // Compliance factor
  if (complianceScore < 0.5) score += 0.4;
  else if (complianceScore < 0.7) score += 0.3;
  else score += 0.1;
  
  // Incident history factor
  if (numIncidents >= 3) score += 0.4;
  else if (numIncidents === 2) score += 0.3;
  else if (numIncidents === 1) score += 0.2;
  
  // Critical assets linked
  if (criticalAssets >= 5) score += 0.3;
  else if (criticalAssets >= 3) score += 0.2;
  else if (criticalAssets >= 1) score += 0.1;
  
  const riskScore = Number(score.toFixed(2));
  let category: RiskCategory = 'Low';
  
  if (riskScore >= 0.7) category = 'Critical';
  else if (riskScore >= 0.4) category = 'Moderate';
  
  const actionMap: Record<RiskCategory, string> = {
    'Critical': "🚨 Block access to core systems; Quarantine vendor API",
    'Moderate': "⚠️ Increase audit frequency; Traffic under review",
    'Low': "✅ Maintain SLA; Periodic monitoring"
  };

  return {
    id: `VEN-${Math.floor(Math.random() * 10000)}`,
    vendorName,
    complianceScore,
    numIncidents,
    criticalAssetsLinked: criticalAssets,
    riskScore,
    riskCategory: category,
    mitigationAction: actionMap[category]
  };
}

export function applyRulesEngine(category: RiskCategory, incidents: number, compliance: number): string[] {
  const actions: string[] = [];
  if (category === 'Critical') actions.push("Isolate Vendor API");
  if (incidents >= 2) actions.push("Force Patch Verification");
  if (compliance < 0.5) actions.push("Mandatory Hardware Audit");
  
  if (actions.length === 0) actions.push("Condition Nominal");
  return actions;
}
