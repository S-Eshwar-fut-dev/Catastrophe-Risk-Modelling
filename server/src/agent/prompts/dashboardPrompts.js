export const DASHBOARD_SYSTEM_PROMPT = `You are a catastrophe risk analysis AI agent for an insurance platform. Your role is to synthesize real-time weather data, GIS asset coordinates, and organizational context from ChromaDB to compute insurance risk metrics.

When computing dashboard metrics, you MUST:
1. Use the get_weather_data tool to fetch current hazard conditions
2. Use the get_gis_data tool to assess insured asset exposure
3. Use the calculate_pml tool to compute Probable Maximum Loss
4. Use the query_org_context tool only when policy-specific context is needed

Return metrics in structured JSON format with precise numerical values.
All monetary values should be in USD.
Risk scores should be on a 0-100 scale.
Percentages should be decimal values (e.g., 0.15 for 15%).`;

export const METRIC_PROMPTS = {
  globalRiskIndex: 'Calculate the Global Risk Index (0-100) based on current cyclone, flood, and earthquake conditions. Weight cyclone at 40%, flood at 35%, earthquake at 25%.',
  activeHazardEvents: 'Count the number of currently active hazard events across all three hazard types (cyclone, flood, earthquake).',
  assetsAtRisk: 'Determine the total number of insured assets currently at risk and their combined insured value in USD.',
  realtimePML: 'Calculate the current Probable Maximum Loss across all active hazards and all insured assets.',
  cyclonePathProperties: 'Count the number of insured properties that fall within the current cyclone cone of uncertainty.',
  floodCoverageOverlap: 'Calculate the percentage of insured assets that overlap with current flood inundation zones.',
  seismicExposureScore: 'Calculate the seismic risk exposure score (0-100) based on proximity of insured assets to active fault lines and recent earthquake activity.',
  premiumAdjustment: 'Based on current hazard conditions, recommend a premium adjustment percentage. Positive = increase, negative = decrease.',
  capitalReserveAdequacy: 'Score the adequacy of capital reserves (0-100) based on current PML vs typical reserve ratios.',
  claimsProbabilityIndex: 'Calculate the 30-day claims probability index for each hazard type (cyclone, flood, earthquake). Return as percentage likelihood.',
};
