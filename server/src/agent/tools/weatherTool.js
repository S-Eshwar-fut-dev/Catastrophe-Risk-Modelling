import { z } from 'zod';
import { getCurrentWeather, getWeatherForecast } from '../../services/weatherService.js';

export const weatherToolDefinition = {
  name: 'get_weather_data',
  description: 'Retrieves current weather conditions including cyclone trajectories, flood zone status, and seismic activity. Can also fetch forecast data for a specified number of hours ahead.',
  inputSchema: z.object({
    hoursAhead: z.number().min(0).max(72).optional().describe('Hours ahead for forecast. 0 or omitted = current conditions.'),
    hazardType: z.enum(['cyclone', 'flood', 'earthquake', 'all']).optional().describe('Filter for specific hazard type'),
  }),
};

export async function weatherToolCallback({ hoursAhead, hazardType }) {
  const data = hoursAhead && hoursAhead > 0
    ? getWeatherForecast(hoursAhead)
    : getCurrentWeather();

  if (hazardType && hazardType !== 'all') {
    return JSON.stringify({
      timestamp: data.timestamp,
      [hazardType === 'earthquake' ? 'seismic' : hazardType]: data[hazardType === 'earthquake' ? 'seismic' : hazardType],
      conditions: data.conditions,
      alerts: data.alerts.filter((a) => a.type === hazardType),
    });
  }

  return JSON.stringify(data);
}
