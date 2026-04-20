const CYCLONE_BASE = {
  name: 'Cyclone Amara',
  category: 4,
  currentLat: 15.8,
  currentLng: 88.2,
  windSpeedKmh: 215,
  pressureHpa: 935,
  movementBearing: 315,
  movementSpeedKmh: 22,
  trajectoryPoints: [
    { lat: 14.2, lng: 90.5, hour: -24 },
    { lat: 14.8, lng: 89.8, hour: -18 },
    { lat: 15.3, lng: 89.1, hour: -12 },
    { lat: 15.8, lng: 88.2, hour: 0 },
    { lat: 16.4, lng: 87.3, hour: 12 },
    { lat: 17.1, lng: 86.5, hour: 24 },
    { lat: 17.9, lng: 85.8, hour: 36 },
    { lat: 18.6, lng: 85.2, hour: 48 },
    { lat: 19.4, lng: 84.7, hour: 60 },
    { lat: 20.1, lng: 84.3, hour: 72 },
  ],
  coneOfUncertainty: {
    radius12h: 45,
    radius24h: 85,
    radius48h: 150,
    radius72h: 230,
  },
};

const FLOOD_BASE = {
  region: 'Ganges-Brahmaputra Delta',
  currentLevel: 8.2,
  criticalLevel: 9.0,
  zones: [
    { lat: 22.5, lng: 89.0, intensity: 0.9, radiusKm: 35, name: 'Zone-A Sundarbans' },
    { lat: 22.8, lng: 89.5, intensity: 0.7, radiusKm: 28, name: 'Zone-B Khulna' },
    { lat: 23.1, lng: 89.8, intensity: 0.5, radiusKm: 22, name: 'Zone-C Jessore' },
    { lat: 22.3, lng: 88.8, intensity: 0.85, radiusKm: 30, name: 'Zone-D Kolkata South' },
    { lat: 23.4, lng: 90.2, intensity: 0.4, radiusKm: 18, name: 'Zone-E Dhaka Periphery' },
  ],
  riverLevels: [
    { name: 'Ganges', level: 8.2, trend: 'rising' },
    { name: 'Brahmaputra', level: 7.8, trend: 'stable' },
    { name: 'Meghna', level: 6.5, trend: 'rising' },
  ],
};

const SEISMIC_BASE = {
  region: 'Pacific Ring of Fire — Japan Segment',
  recentQuakes: [
    { lat: 35.6, lng: 139.7, magnitude: 4.2, depth: 35, timestamp: Date.now() - 7200000 },
    { lat: 34.9, lng: 138.5, magnitude: 3.8, depth: 28, timestamp: Date.now() - 18000000 },
    { lat: 36.2, lng: 140.1, magnitude: 5.1, depth: 42, timestamp: Date.now() - 43200000 },
    { lat: 33.8, lng: 135.2, magnitude: 3.5, depth: 15, timestamp: Date.now() - 86400000 },
    { lat: 35.2, lng: 136.8, magnitude: 4.7, depth: 55, timestamp: Date.now() - 172800000 },
  ],
  faultLines: [
    { name: 'Nankai Trough', points: [{ lat: 33.0, lng: 135.0 }, { lat: 34.5, lng: 138.0 }, { lat: 35.0, lng: 140.0 }] },
    { name: 'Sagami Trough', points: [{ lat: 34.8, lng: 139.0 }, { lat: 35.5, lng: 140.5 }] },
  ],
  riskScore: 72,
};

function addVariance(value, pct = 0.03) {
  const factor = 1 + (Math.random() * 2 - 1) * pct;
  return Math.round(value * factor * 100) / 100;
}

function shiftCoord(val, maxDelta = 0.15) {
  return Math.round((val + (Math.random() * 2 - 1) * maxDelta) * 10000) / 10000;
}

export function getCurrentWeather() {
  const now = new Date();
  return {
    timestamp: now.toISOString(),
    cyclone: {
      ...CYCLONE_BASE,
      currentLat: shiftCoord(CYCLONE_BASE.currentLat, 0.05),
      currentLng: shiftCoord(CYCLONE_BASE.currentLng, 0.05),
      windSpeedKmh: addVariance(CYCLONE_BASE.windSpeedKmh, 0.04),
      pressureHpa: addVariance(CYCLONE_BASE.pressureHpa, 0.01),
      trajectoryPoints: CYCLONE_BASE.trajectoryPoints.map((p) => ({
        lat: shiftCoord(p.lat, 0.08),
        lng: shiftCoord(p.lng, 0.08),
        hour: p.hour,
      })),
    },
    flood: {
      ...FLOOD_BASE,
      currentLevel: addVariance(FLOOD_BASE.currentLevel, 0.03),
      zones: FLOOD_BASE.zones.map((z) => ({
        ...z,
        intensity: Math.min(1, addVariance(z.intensity, 0.05)),
        radiusKm: addVariance(z.radiusKm, 0.04),
      })),
      riverLevels: FLOOD_BASE.riverLevels.map((r) => ({
        ...r,
        level: addVariance(r.level, 0.03),
      })),
    },
    seismic: {
      ...SEISMIC_BASE,
      riskScore: addVariance(SEISMIC_BASE.riskScore, 0.04),
      recentQuakes: SEISMIC_BASE.recentQuakes.map((q) => ({
        ...q,
        lat: shiftCoord(q.lat, 0.02),
        lng: shiftCoord(q.lng, 0.02),
        magnitude: addVariance(q.magnitude, 0.05),
      })),
    },
    conditions: {
      temperature: addVariance(28, 0.1),
      humidity: addVariance(82, 0.05),
      windSpeed: addVariance(45, 0.1),
      windDirection: 'NNW',
      precipitation: addVariance(12, 0.15),
      visibility: addVariance(8, 0.1),
    },
    alerts: [
      { type: 'cyclone', severity: 'critical', message: `Category ${CYCLONE_BASE.category} cyclone ${CYCLONE_BASE.name} approaching eastern coast` },
      { type: 'flood', severity: 'high', message: 'River levels approaching critical threshold in Ganges-Brahmaputra Delta' },
      { type: 'earthquake', severity: 'medium', message: 'Elevated seismic activity detected along Nankai Trough' },
    ],
  };
}

export function getWeatherForecast(hoursAhead = 24) {
  const base = getCurrentWeather();
  const hourFraction = hoursAhead / 72;

  const futureTrajectory = base.cyclone.trajectoryPoints.filter((p) => p.hour <= hoursAhead);
  const lastPoint = futureTrajectory[futureTrajectory.length - 1] || base.cyclone.trajectoryPoints[0];

  return {
    ...base,
    forecastHour: hoursAhead,
    cyclone: {
      ...base.cyclone,
      currentLat: lastPoint.lat,
      currentLng: lastPoint.lng,
      windSpeedKmh: base.cyclone.windSpeedKmh * (1 - hourFraction * 0.15),
      category: hoursAhead > 48 ? Math.max(1, base.cyclone.category - 1) : base.cyclone.category,
    },
    flood: {
      ...base.flood,
      currentLevel: base.flood.currentLevel + hourFraction * 1.2,
      zones: base.flood.zones.map((z) => ({
        ...z,
        intensity: Math.min(1, z.intensity + hourFraction * 0.15),
        radiusKm: z.radiusKm * (1 + hourFraction * 0.3),
      })),
    },
    seismic: {
      ...base.seismic,
      riskScore: Math.min(100, base.seismic.riskScore + hourFraction * 8),
    },
  };
}

export function getHistoricalWeather(startDate, endDate) {
  const days = Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000);
  const data = [];
  for (let i = 0; i <= days; i++) {
    const date = new Date(new Date(startDate).getTime() + i * 86400000);
    data.push({
      date: date.toISOString().split('T')[0],
      cycloneRisk: addVariance(45 + Math.sin(i / 5) * 20, 0.1),
      floodRisk: addVariance(55 + Math.cos(i / 3) * 15, 0.1),
      seismicRisk: addVariance(35 + Math.sin(i / 7) * 10, 0.1),
      pml: addVariance(2500000000 + Math.sin(i / 4) * 800000000, 0.08),
      assetsAtRisk: Math.round(addVariance(340 + Math.sin(i / 6) * 80, 0.05)),
    });
  }
  return data;
}
