import { z } from 'zod';
import { getInsuredAssets, getAssetsAtRisk, getAssetsByRegion, getRegions } from '../../services/gisService.js';
import { getCurrentWeather } from '../../services/weatherService.js';

export const gisToolDefinition = {
  name: 'get_gis_data',
  description: 'Retrieves insured asset location data from the GIS feed. Can return all assets, assets in a specific region, or assets currently at risk from active hazards.',
  inputSchema: z.object({
    action: z.enum(['all_assets', 'by_region', 'at_risk', 'regions']).describe('Type of GIS data to retrieve'),
    regionId: z.string().optional().describe('Region ID when action is by_region'),
    hazardType: z.enum(['cyclone', 'flood', 'earthquake', 'all']).optional().describe('Hazard type filter when action is at_risk'),
  }),
};

export async function gisToolCallback({ action, regionId, hazardType }) {
  switch (action) {
    case 'all_assets':
      return JSON.stringify({ assets: getInsuredAssets(), count: getInsuredAssets().length });
    case 'by_region':
      const regionAssets = getAssetsByRegion(regionId || '');
      return JSON.stringify({ assets: regionAssets, count: regionAssets.length, region: regionId });
    case 'at_risk': {
      const weather = getCurrentWeather();
      const atRisk = getAssetsAtRisk(hazardType || 'all', weather);
      const totalValue = atRisk.reduce((sum, a) => sum + a.insuredValue, 0);
      return JSON.stringify({ assets: atRisk, count: atRisk.length, totalValueAtRisk: totalValue });
    }
    case 'regions':
      return JSON.stringify({ regions: getRegions() });
    default:
      return JSON.stringify({ error: 'Unknown action' });
  }
}
