import { z } from 'zod';
import { getHistoricalWeather } from '../../services/weatherService.js';
import { getInsuredAssets } from '../../services/gisService.js';

export const reportGeneratorToolDefinition = {
  name: 'generate_report_data',
  description: 'Generates comprehensive report data for a specified date range including PML trends, hazard event summaries, asset risk exposure, and premium adjustment history.',
  inputSchema: z.object({
    startDate: z.string().describe('Start date in YYYY-MM-DD format'),
    endDate: z.string().describe('End date in YYYY-MM-DD format'),
    reportType: z.enum(['full', 'pml_trend', 'hazard_summary', 'asset_exposure']).optional().describe('Type of report to generate'),
  }),
};

function addVariance(val, pct = 0.03) {
  return Math.round(val * (1 + (Math.random() * 2 - 1) * pct));
}

export async function reportGeneratorToolCallback({ startDate, endDate, reportType }) {
  const historicalData = getHistoricalWeather(startDate, endDate);
  const assets = getInsuredAssets();
  const totalInsuredValue = assets.reduce((sum, a) => sum + a.insuredValue, 0);
  const type = reportType || 'full';

  const pmlTrend = historicalData.map((d) => ({
    date: d.date,
    pml: d.pml,
    cycloneRisk: d.cycloneRisk,
    floodRisk: d.floodRisk,
    seismicRisk: d.seismicRisk,
  }));

  const hazardEvents = [
    {
      id: 'EVT-001',
      type: 'cyclone',
      name: 'Cyclone Amara',
      severity: 'critical',
      peakDate: historicalData[Math.floor(historicalData.length * 0.3)]?.date,
      peakPML: addVariance(3200000000),
      assetsAffected: addVariance(47),
      status: 'active',
    },
    {
      id: 'EVT-002',
      type: 'flood',
      name: 'Ganges Delta Flooding',
      severity: 'high',
      peakDate: historicalData[Math.floor(historicalData.length * 0.6)]?.date,
      peakPML: addVariance(1800000000),
      assetsAffected: addVariance(32),
      status: 'active',
    },
    {
      id: 'EVT-003',
      type: 'earthquake',
      name: 'Nankai Trough Seismic Cluster',
      severity: 'medium',
      peakDate: historicalData[Math.floor(historicalData.length * 0.8)]?.date,
      peakPML: addVariance(950000000),
      assetsAffected: addVariance(18),
      status: 'monitoring',
    },
  ];

  const lossDistribution = {
    cyclone: addVariance(45),
    flood: addVariance(32),
    earthquake: addVariance(23),
  };

  const regionExposure = [
    { region: 'Bay of Bengal Coast', exposure: addVariance(2800000000), assetCount: 20 },
    { region: 'Ganges-Brahmaputra Delta', exposure: addVariance(1950000000), assetCount: 25 },
    { region: 'Japan Pacific Coast', exposure: addVariance(3200000000), assetCount: 20 },
    { region: 'Florida Atlantic Coast', exposure: addVariance(2100000000), assetCount: 15 },
    { region: 'Caribbean Islands', exposure: addVariance(1400000000), assetCount: 12 },
  ];

  const premiumHistory = historicalData.filter((_, i) => i % 7 === 0).map((d) => ({
    date: d.date,
    adjustmentPct: Math.round((Math.random() * 10 - 2) * 100) / 100,
    reason: ['Cyclone trajectory shift', 'Flood level increase', 'Seismic activity spike', 'Risk normalization'][Math.floor(Math.random() * 4)],
  }));

  const report = {
    reportId: `RPT-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    dateRange: { startDate, endDate },
    summary: {
      totalInsuredValue,
      totalAssets: assets.length,
      averagePML: addVariance(Math.round(historicalData.reduce((s, d) => s + d.pml, 0) / historicalData.length)),
      peakPML: addVariance(Math.round(Math.max(...historicalData.map((d) => d.pml)))),
      totalHazardEvents: hazardEvents.length,
    },
    ...(type === 'full' || type === 'pml_trend' ? { pmlTrend } : {}),
    ...(type === 'full' || type === 'hazard_summary' ? { hazardEvents } : {}),
    ...(type === 'full' || type === 'asset_exposure' ? { regionExposure, lossDistribution } : {}),
    ...(type === 'full' ? { premiumHistory } : {}),
  };

  return JSON.stringify(report);
}
