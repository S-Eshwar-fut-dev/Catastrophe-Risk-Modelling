import { Router } from 'express';
import { getInsuredAssets, getAssetsByRegion, getRegions } from '../services/gisService.js';

const router = Router();

router.get('/assets', (req, res) => {
  const { region } = req.query;
  const assets = region ? getAssetsByRegion(region) : getInsuredAssets();
  res.json({
    success: true,
    assets,
    count: assets.length,
    totalInsuredValue: assets.reduce((s, a) => s + a.insuredValue, 0),
    timestamp: new Date().toISOString(),
  });
});

router.get('/regions', (req, res) => {
  res.json({ success: true, regions: getRegions() });
});

export default router;
