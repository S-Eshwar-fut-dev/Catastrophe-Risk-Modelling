import { Router } from 'express';
import { queryAgent } from '../agent/strandAgent.js';

const router = Router();

router.get('/dashboard', async (req, res, next) => {
  try {
    const result = await queryAgent('Compute all 10 dashboard metrics using current weather, GIS, and context data', { type: 'dashboard' });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
