import config from '../config/index.js';
import { weatherToolDefinition, weatherToolCallback } from './tools/weatherTool.js';
import { gisToolDefinition, gisToolCallback } from './tools/gisTool.js';
import { chromaQueryToolDefinition, chromaQueryToolCallback } from './tools/chromaQueryTool.js';
import { pmlCalculatorToolDefinition, pmlCalculatorToolCallback } from './tools/pmlCalculatorTool.js';
import { reportGeneratorToolDefinition, reportGeneratorToolCallback } from './tools/reportGeneratorTool.js';
import { DASHBOARD_SYSTEM_PROMPT, METRIC_PROMPTS } from './prompts/dashboardPrompts.js';
import { SIMULATION_SYSTEM_PROMPT, SIMULATION_PROMPT_TEMPLATE } from './prompts/simulationPrompts.js';
import { INSIGHT_SYSTEM_PROMPT, INSIGHT_GENERATION_PROMPT, CHAT_SYSTEM_PROMPT } from './prompts/insightPrompts.js';
import { getCurrentWeather, getWeatherForecast, getHistoricalWeather } from '../services/weatherService.js';
import { getInsuredAssets, getAssetsAtRisk, getRegions } from '../services/gisService.js';

const toolRegistry = {
  get_weather_data: { definition: weatherToolDefinition, callback: weatherToolCallback },
  get_gis_data: { definition: gisToolDefinition, callback: gisToolCallback },
  query_org_context: { definition: chromaQueryToolDefinition, callback: chromaQueryToolCallback },
  calculate_pml: { definition: pmlCalculatorToolDefinition, callback: pmlCalculatorToolCallback },
  generate_report_data: { definition: reportGeneratorToolDefinition, callback: reportGeneratorToolCallback },
};

let liveAgent = null;

async function initializeLiveAgent() {
  if (liveAgent) return liveAgent;
  try {
    const { Agent, tool } = await import('@strands-agents/sdk');
    const tools = Object.entries(toolRegistry).map(([, { definition, callback }]) =>
      tool({
        name: definition.name,
        description: definition.description,
        inputSchema: definition.inputSchema,
        callback,
      })
    );
    liveAgent = new Agent({
      systemPrompt: DASHBOARD_SYSTEM_PROMPT,
      tools,
    });
    console.log('[StrandAgent] Live agent initialized');
    return liveAgent;
  } catch (err) {
    console.error('[StrandAgent] Failed to initialize live agent:', err.message);
    throw err;
  }
}

async function simulateLatency() {
  const latency = config.mockLatencyMs + Math.random() * 400 - 200;
  await new Promise((r) => setTimeout(r, Math.max(200, latency)));
}

function addVariance(val, pct = 0.03) {
  return Math.round(val * (1 + (Math.random() * 2 - 1) * pct));
}

async function mockQueryAgent(prompt, context = {}) {
  await simulateLatency();

  const weather = context.hoursAhead ? getWeatherForecast(context.hoursAhead) : getCurrentWeather();
  const assets = getInsuredAssets();
  const assetsAtRisk = getAssetsAtRisk('all', weather);
  const totalInsuredValue = assets.reduce((s, a) => s + a.insuredValue, 0);
  const atRiskValue = assetsAtRisk.reduce((s, a) => s + a.insuredValue, 0);

  if (prompt.includes('dashboard') || prompt.includes('metrics') || context.type === 'dashboard') {
    return {
      success: true,
      metrics: {
        globalRiskIndex: addVariance(72, 0.04),
        activeHazardEvents: Math.floor(Math.random() * 2) + 7,
        assetsAtRisk: { count: addVariance(assetsAtRisk.length, 0.03), value: addVariance(atRiskValue, 0.04) },
        realtimePML: addVariance(2847000000, 0.05),
        cyclonePathProperties: addVariance(47, 0.04),
        floodCoverageOverlap: addVariance(34.7, 0.05),
        seismicExposureScore: addVariance(68, 0.04),
        premiumAdjustment: addVariance(12.5, 0.08),
        capitalReserveAdequacy: addVariance(74, 0.03),
        claimsProbabilityIndex: {
          cyclone: addVariance(42, 0.05),
          flood: addVariance(38, 0.05),
          earthquake: addVariance(22, 0.05),
        },
      },
      timestamp: new Date().toISOString(),
      agentId: 'mock-strand-agent-v1',
    };
  }

  if (prompt.includes('simulation') || context.type === 'simulation') {
    const { hazardType = 'cyclone', intensity = 3, region = 'bay-of-bengal' } = context;
    const result = JSON.parse(await pmlCalculatorToolCallback({ hazardType, intensity, regionId: region }));

    const narratives = {
      cyclone: `Based on the simulation of a Category ${intensity} cyclone impacting the ${region} region, our models project a Probable Maximum Loss of $${(result.pml / 1e9).toFixed(2)}B. The cyclone's projected trajectory intersects ${result.assetsAtRiskCount} insured assets with a combined insured value of $${(result.totalInsuredValue / 1e9).toFixed(2)}B.\n\nThe most vulnerable asset class is agricultural properties, with a vulnerability coefficient of 0.55, followed by residential properties at 0.35. Infrastructure assets show the highest absolute exposure due to their individual policy values.\n\nRecommendation: Increase capital reserves by ${result.capitalReserveAdjustment}% and issue premium adjustment notices for Zone-C and Zone-D properties within 48 hours. Consider activating reinsurance treaties if PML exceeds $3B threshold.`,
      flood: `Simulation of a ${intensity}-meter flood event in the ${region} region indicates a PML of $${(result.pml / 1e9).toFixed(2)}B across ${result.assetsAtRiskCount} exposed assets. River level projections suggest the flood zone will expand by approximately ${Math.round(intensity * 8)}% over the next 24 hours.\n\nAgricultural assets face the highest loss ratio at 60% vulnerability, while infrastructure assets maintain resilience at 15%. The Ganges-Brahmaputra Delta shows the highest concentration of exposed policies.\n\nRecommendation: Activate flood response protocols for all Zone-A and Zone-B policies. Pre-position claims adjusters in the Sundarbans and Khulna districts. Reserve adjustment of +${result.capitalReserveAdjustment}% recommended.`,
      earthquake: `A magnitude ${intensity} seismic event simulation in the ${region} region yields a PML estimate of $${(result.pml / 1e9).toFixed(2)}B. ${result.assetsAtRiskCount} insured assets fall within the impact radius of ${Math.round(intensity * 30)}km from the projected epicenter.\n\nResidential properties show the highest vulnerability at 0.45, reflecting typical non-seismic construction standards in the region. Commercial and industrial assets contribute significantly to absolute PML due to higher insured values.\n\nRecommendation: Review all policies within ${Math.round(intensity * 30)}km of the Nankai Trough. Capital reserve increase of ${result.capitalReserveAdjustment}% is advised. Engage structural engineering assessment for commercial properties exceeding $10M insured value.`,
    };

    return {
      success: true,
      simulation: {
        ...result,
        narrative: narratives[hazardType] || narratives.cyclone,
        hazardType,
        intensity,
        region,
      },
      timestamp: new Date().toISOString(),
      agentId: 'mock-strand-agent-v1',
    };
  }

  if (prompt.includes('insight') || context.type === 'insights') {
    const insights = [];
    const urgencies = ['critical', 'high', 'high', 'medium', 'medium', 'medium', 'low', 'low', 'low', 'low'];
    const reasons = [
      `Cyclone Amara trajectory intersects ${addVariance(47)} insured properties in Zone-C with combined value of $${addVariance(890)}M`,
      `Flood inundation zone expanded ${addVariance(12)}% in last 6 hours, now covering ${addVariance(23)} additional assets`,
      `Seismic risk score elevated to ${addVariance(72)} following M${addVariance(5.1, 0.05)} tremor near Nankai Trough`,
      `${addVariance(15)} commercial properties in Bay of Bengal coast exceed risk tolerance threshold`,
      `River Ganges level at ${addVariance(8.2, 0.03)}m approaching critical ${addVariance(9.0, 0.01)}m threshold`,
      `Historical claims pattern suggests ${addVariance(35)}% increase in flood claims during current monsoon phase`,
      `Premium-to-risk ratio for Zone-D residential portfolio dropped below 1.2x minimum threshold`,
      `Reinsurance treaty trigger threshold approaching — current PML at ${addVariance(85)}% of treaty limit`,
      `Wind speed acceleration detected — cyclone may intensify to Category ${Math.min(5, addVariance(5, 0.1))} within 12 hours`,
      `Agricultural asset portfolio in Jessore district shows ${addVariance(60)}% flood vulnerability exposure`,
    ];

    for (let i = 0; i < 10; i++) {
      insights.push({
        id: `INS-${String(1000 + i).padStart(6, '0')}`,
        policyId: `POL-${String(1001 + Math.floor(Math.random() * 92)).padStart(6, '0')}`,
        region: getRegions()[Math.floor(Math.random() * 5)].name,
        premiumAdjustment: Math.round((Math.random() * 20 - 3) * 100) / 100,
        reason: reasons[i],
        urgency: urgencies[i],
        hazardType: ['cyclone', 'flood', 'earthquake'][Math.floor(Math.random() * 3)],
        timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(),
        status: 'new',
      });
    }

    return { success: true, insights, timestamp: new Date().toISOString(), agentId: 'mock-strand-agent-v1' };
  }

  if (prompt.includes('report') || context.type === 'report') {
    const { startDate = '2026-03-01', endDate = '2026-04-20' } = context;
    const reportData = JSON.parse(await reportGeneratorToolCallback({ startDate, endDate, reportType: 'full' }));
    return { success: true, report: reportData, timestamp: new Date().toISOString(), agentId: 'mock-strand-agent-v1' };
  }

  if (prompt.includes('map') || context.type === 'map') {
    const hoursAhead = context.hoursAhead || 0;
    const hazardType = context.hazardType || 'all';
    const forecast = hoursAhead > 0 ? getWeatherForecast(hoursAhead) : getCurrentWeather();
    const mapAssets = getAssetsAtRisk(hazardType, forecast);

    const heatmapPoints = [];
    if (hazardType === 'all' || hazardType === 'cyclone') {
      for (const p of forecast.cyclone.trajectoryPoints) {
        if (p.hour >= 0 && p.hour <= hoursAhead) {
          for (let j = 0; j < 15; j++) {
            heatmapPoints.push({ lat: p.lat + (Math.random() - 0.5) * 1.5, lng: p.lng + (Math.random() - 0.5) * 1.5, intensity: 0.7 + Math.random() * 0.3, type: 'cyclone' });
          }
        }
      }
    }
    if (hazardType === 'all' || hazardType === 'flood') {
      for (const z of forecast.flood.zones) {
        for (let j = 0; j < 10; j++) {
          heatmapPoints.push({ lat: z.lat + (Math.random() - 0.5) * 0.5, lng: z.lng + (Math.random() - 0.5) * 0.5, intensity: z.intensity, type: 'flood' });
        }
      }
    }
    if (hazardType === 'all' || hazardType === 'earthquake') {
      for (const q of forecast.seismic.recentQuakes) {
        for (let j = 0; j < 8; j++) {
          heatmapPoints.push({ lat: q.lat + (Math.random() - 0.5) * 0.8, lng: q.lng + (Math.random() - 0.5) * 0.8, intensity: q.magnitude / 10, type: 'earthquake' });
        }
      }
    }

    return {
      success: true,
      mapData: {
        assets: mapAssets.slice(0, 50),
        heatmapPoints,
        trajectories: {
          cyclone: forecast.cyclone.trajectoryPoints.filter((p) => p.hour <= hoursAhead || hoursAhead === 0),
          coneOfUncertainty: forecast.cyclone.coneOfUncertainty,
          floodZones: forecast.flood.zones,
          faultLines: forecast.seismic.faultLines,
          seismicEvents: forecast.seismic.recentQuakes,
        },
        weather: forecast,
      },
      timestamp: new Date().toISOString(),
      agentId: 'mock-strand-agent-v1',
    };
  }

  if (context.type === 'chat') {
    await simulateLatency();
    const weather = getCurrentWeather();
    const pmlResult = JSON.parse(await pmlCalculatorToolCallback({ hazardType: 'all' }));

    return {
      success: true,
      response: `Based on current hazard analysis:\n\n**Current PML**: $${(pmlResult.pml / 1e9).toFixed(2)}B across ${pmlResult.assetsAtRiskCount} exposed assets.\n\n**Cyclone Amara** (Category ${weather.cyclone.category}): Currently at ${weather.cyclone.currentLat}°N, ${weather.cyclone.currentLng}°E with ${weather.cyclone.windSpeedKmh} km/h sustained winds. The cone of uncertainty extends ${weather.cyclone.coneOfUncertainty.radius72h}km at the 72-hour mark.\n\n**Flood Status**: River levels at ${weather.flood.currentLevel}m against a ${9.0}m critical threshold. ${weather.flood.zones.length} active flood zones in the Ganges-Brahmaputra Delta.\n\n**Seismic Activity**: Risk score at ${Math.round(weather.seismic.riskScore)}/100. ${weather.seismic.recentQuakes.length} recent events recorded along the Nankai Trough.\n\nTo answer your specific question: "${prompt}" — I recommend reviewing the regional breakdown in the PML Simulation page for detailed exposure analysis. Current data suggests a premium adjustment of +${addVariance(12.5, 0.1)}% across high-risk zones.`,
      timestamp: new Date().toISOString(),
      agentId: 'mock-strand-agent-v1',
    };
  }

  return {
    success: true,
    response: 'Query processed. Use context.type to specify the response format (dashboard, simulation, insights, report, map, chat).',
    timestamp: new Date().toISOString(),
    agentId: 'mock-strand-agent-v1',
  };
}

export async function queryAgent(prompt, context = {}) {
  if (config.useMockAgent) {
    return mockQueryAgent(prompt, context);
  }

  const agent = await initializeLiveAgent();
  const enrichedPrompt = `${prompt}\n\nAdditional Context: ${JSON.stringify(context)}`;
  const response = await agent.invoke(enrichedPrompt);
  return { success: true, response: response.toString(), timestamp: new Date().toISOString(), agentId: 'strand-agent-live' };
}

export { toolRegistry };
