import { Router } from 'express';
import { queryAgent } from '../agent/strandAgent.js';
import { validateSimulationInput } from '../services/dataValidator.js';

const router = Router();

router.post('/run', async (req, res, next) => {
  try {
    const validation = validateSimulationInput(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: 'Invalid simulation parameters', details: validation.error.issues });
    }

    const { hazardType, intensity, region, affectedLat, affectedLng } = validation.data;
    const result = await queryAgent('Run PML simulation with given parameters', {
      type: 'simulation',
      hazardType,
      intensity,
      region,
      affectedLat,
      affectedLng,
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
