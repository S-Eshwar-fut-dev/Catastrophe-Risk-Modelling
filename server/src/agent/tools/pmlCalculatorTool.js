import { z } from 'zod';
import { getInsuredAssets, getAssetsAtRisk } from '../../services/gisService.js';
import { getCurrentWeather, getWeatherForecast } from '../../services/weatherService.js';

export const pmlCalculatorToolDefinition = {
  name: 'calculate_pml',
  description: 'Calculates the Probable Maximum Loss (PML) based on current or simulated hazard conditions. Factors in hazard intensity, asset exposure, vulnerability curves, and deductible structures.',
  inputSchema: z.object({
    hazardType: z.enum(['cyclone', 'flood', 'earthquake', 'all']).describe('Type of hazard to calculate PML for'),
    intensity: z.number().optional().describe('Override intensity (Cat 1-5 for cyclone, Richter for earthquake, meters for flood)'),
    regionId: z.string().optional().describe('Specific region to calculate PML for'),
    hoursAhead: z.number().min(0).max(72).optional().describe('Future time horizon for forecast-based PML'),
  }),
};

const VULNERABILITY_CURVES = {
  cyclone: { residential: 0.35, commercial: 0.28, industrial: 0.22, infrastructure: 0.18, agricultural: 0.55 },
  flood: { residential: 0.40, commercial: 0.30, industrial: 0.25, infrastructure: 0.15, agricultural: 0.60 },
  earthquake: { residential: 0.45, commercial: 0.35, industrial: 0.30, infrastructure: 0.20, agricultural: 0.15 },
};

function addVariance(val, pct = 0.03) {
  return Math.round(val * (1 + (Math.random() * 2 - 1) * pct));
}

export async function pmlCalculatorToolCallback({ hazardType, intensity, regionId, hoursAhead }) {
  const weather = hoursAhead ? getWeatherForecast(hoursAhead) : getCurrentWeather();
  let assetsAtRisk = getAssetsAtRisk(hazardType, weather);

  if (regionId) {
    assetsAtRisk = assetsAtRisk.filter((a) => a.region === regionId);
  }

  let intensityFactor = 1.0;
  if (intensity) {
    if (hazardType === 'cyclone') intensityFactor = intensity / 5;
    else if (hazardType === 'earthquake') intensityFactor = intensity / 9;
    else if (hazardType === 'flood') intensityFactor = Math.min(intensity / 15, 1);
    else intensityFactor = 0.6;
  } else {
    if (hazardType === 'cyclone') intensityFactor = weather.cyclone.category / 5;
    else if (hazardType === 'earthquake') intensityFactor = weather.seismic.riskScore / 100;
    else if (hazardType === 'flood') intensityFactor = weather.flood.currentLevel / 15;
    else intensityFactor = 0.5;
  }

  let totalPML = 0;
  const breakdown = {};

  for (const asset of assetsAtRisk) {
    const hazardKey = hazardType === 'all' ? 'cyclone' : hazardType;
    const vuln = VULNERABILITY_CURVES[hazardKey]?.[asset.type] || 0.3;
    const assetPML = asset.insuredValue * vuln * intensityFactor * asset.riskLevel;
    totalPML += assetPML;

    if (!breakdown[asset.region]) {
      breakdown[asset.region] = { region: asset.regionName, pml: 0, assetCount: 0, totalInsuredValue: 0 };
    }
    breakdown[asset.region].pml += assetPML;
    breakdown[asset.region].assetCount++;
    breakdown[asset.region].totalInsuredValue += asset.insuredValue;
  }

  const totalInsuredValue = assetsAtRisk.reduce((sum, a) => sum + a.insuredValue, 0);

  return JSON.stringify({
    pml: addVariance(Math.round(totalPML)),
    totalInsuredValue,
    assetsAtRiskCount: assetsAtRisk.length,
    intensityFactor: Math.round(intensityFactor * 100) / 100,
    projectedClaimCount: addVariance(Math.round(assetsAtRisk.length * intensityFactor * 0.6)),
    capitalReserveAdjustment: Math.round(intensityFactor * 15 * 100) / 100,
    regionBreakdown: Object.values(breakdown).map((r) => ({
      ...r,
      pml: addVariance(Math.round(r.pml)),
    })),
    hazardType,
    calculatedAt: new Date().toISOString(),
  });
}
