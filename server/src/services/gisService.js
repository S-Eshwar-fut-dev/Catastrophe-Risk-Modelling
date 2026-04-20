const REGIONS = [
  { id: 'bay-of-bengal', name: 'Bay of Bengal Coast', centerLat: 16.0, centerLng: 81.5 },
  { id: 'ganges-delta', name: 'Ganges-Brahmaputra Delta', centerLat: 22.5, centerLng: 89.2 },
  { id: 'japan-pacific', name: 'Japan Pacific Coast', centerLat: 35.5, centerLng: 139.5 },
  { id: 'florida-coast', name: 'Florida Atlantic Coast', centerLat: 26.5, centerLng: -80.0 },
  { id: 'caribbean', name: 'Caribbean Islands', centerLat: 18.0, centerLng: -65.0 },
];

const ASSET_TYPES = ['residential', 'commercial', 'industrial', 'infrastructure', 'agricultural'];

function generateAssets() {
  const assets = [];
  let id = 1;

  const assetClusters = [
    { region: REGIONS[0], count: 20, spread: 2.0 },
    { region: REGIONS[1], count: 25, spread: 1.5 },
    { region: REGIONS[2], count: 20, spread: 1.8 },
    { region: REGIONS[3], count: 15, spread: 1.2 },
    { region: REGIONS[4], count: 12, spread: 2.5 },
  ];

  for (const cluster of assetClusters) {
    for (let i = 0; i < cluster.count; i++) {
      const lat = cluster.region.centerLat + (Math.random() * 2 - 1) * cluster.spread;
      const lng = cluster.region.centerLng + (Math.random() * 2 - 1) * cluster.spread;
      const type = ASSET_TYPES[Math.floor(Math.random() * ASSET_TYPES.length)];

      const valueRanges = {
        residential: [500000, 5000000],
        commercial: [2000000, 25000000],
        industrial: [10000000, 100000000],
        infrastructure: [50000000, 500000000],
        agricultural: [200000, 3000000],
      };
      const [minVal, maxVal] = valueRanges[type];
      const insuredValue = Math.round(minVal + Math.random() * (maxVal - minVal));

      assets.push({
        assetId: `AST-${String(id).padStart(4, '0')}`,
        policyId: `POL-${String(1000 + id).padStart(6, '0')}`,
        lat: Math.round(lat * 10000) / 10000,
        lng: Math.round(lng * 10000) / 10000,
        type,
        insuredValue,
        region: cluster.region.id,
        regionName: cluster.region.name,
        constructionYear: 1985 + Math.floor(Math.random() * 40),
        riskTier: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)],
      });
      id++;
    }
  }
  return assets;
}

let cachedAssets = null;

export function getInsuredAssets() {
  if (!cachedAssets) {
    cachedAssets = generateAssets();
  }
  return cachedAssets;
}

export function getAssetsByRegion(regionId) {
  return getInsuredAssets().filter((a) => a.region === regionId);
}

export function getAssetsInRadius(lat, lng, radiusKm) {
  return getInsuredAssets().filter((a) => {
    const dist = haversineDistance(lat, lng, a.lat, a.lng);
    return dist <= radiusKm;
  });
}

export function getAssetsAtRisk(hazardType, weather) {
  const assets = getInsuredAssets();
  const atRisk = [];

  for (const asset of assets) {
    let risk = 0;

    if (hazardType === 'cyclone' || hazardType === 'all') {
      const distToCyclone = haversineDistance(
        asset.lat, asset.lng,
        weather.cyclone.currentLat, weather.cyclone.currentLng
      );
      if (distToCyclone < weather.cyclone.coneOfUncertainty.radius72h) {
        risk = Math.max(risk, 1 - distToCyclone / weather.cyclone.coneOfUncertainty.radius72h);
      }
    }

    if (hazardType === 'flood' || hazardType === 'all') {
      for (const zone of weather.flood.zones) {
        const distToFlood = haversineDistance(asset.lat, asset.lng, zone.lat, zone.lng);
        if (distToFlood < zone.radiusKm) {
          risk = Math.max(risk, zone.intensity * (1 - distToFlood / zone.radiusKm));
        }
      }
    }

    if (hazardType === 'earthquake' || hazardType === 'all') {
      for (const quake of weather.seismic.recentQuakes) {
        const distToQuake = haversineDistance(asset.lat, asset.lng, quake.lat, quake.lng);
        const impactRadius = quake.magnitude * 30;
        if (distToQuake < impactRadius) {
          risk = Math.max(risk, (quake.magnitude / 10) * (1 - distToQuake / impactRadius));
        }
      }
    }

    if (risk > 0.1) {
      atRisk.push({ ...asset, riskLevel: Math.round(risk * 100) / 100 });
    }
  }

  return atRisk.sort((a, b) => b.riskLevel - a.riskLevel);
}

export function getRegions() {
  return REGIONS;
}

function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
