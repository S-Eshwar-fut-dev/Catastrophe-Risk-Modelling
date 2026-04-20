import { z } from 'zod';

const assetSchema = z.object({
  assetId: z.string().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  type: z.enum(['residential', 'commercial', 'industrial', 'infrastructure', 'agricultural']),
  insuredValue: z.number().positive(),
  policyId: z.string().min(1),
});

const weatherDataSchema = z.object({
  timestamp: z.string(),
  cyclone: z.object({
    currentLat: z.number(),
    currentLng: z.number(),
    windSpeedKmh: z.number().nonnegative(),
    category: z.number().int().min(1).max(5),
  }).passthrough(),
  flood: z.object({
    currentLevel: z.number().nonnegative(),
    zones: z.array(z.object({
      lat: z.number(),
      lng: z.number(),
      intensity: z.number().min(0).max(1),
    }).passthrough()),
  }).passthrough(),
  seismic: z.object({
    riskScore: z.number().min(0).max(100),
    recentQuakes: z.array(z.object({
      lat: z.number(),
      lng: z.number(),
      magnitude: z.number().min(0).max(10),
    }).passthrough()),
  }).passthrough(),
}).passthrough();

const simulationInputSchema = z.object({
  hazardType: z.enum(['flood', 'earthquake', 'cyclone']),
  intensity: z.number().positive(),
  region: z.string().min(1),
  affectedLat: z.number().min(-90).max(90).optional(),
  affectedLng: z.number().min(-180).max(180).optional(),
});

export function validateAsset(data) {
  return assetSchema.safeParse(data);
}

export function validateAssetBatch(dataArray) {
  const results = { valid: [], invalid: [] };
  for (const item of dataArray) {
    const result = assetSchema.safeParse(item);
    if (result.success) {
      results.valid.push(result.data);
    } else {
      results.invalid.push({ data: item, errors: result.error.issues });
    }
  }
  return results;
}

export function validateWeatherData(data) {
  return weatherDataSchema.safeParse(data);
}

export function validateSimulationInput(data) {
  return simulationInputSchema.safeParse(data);
}

export function filterOutliers(values, stdDevThreshold = 2) {
  if (values.length < 3) return values;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const stdDev = Math.sqrt(values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length);
  return values.filter((v) => Math.abs(v - mean) <= stdDevThreshold * stdDev);
}
