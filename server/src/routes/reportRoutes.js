import { Router } from 'express';
import { queryAgent } from '../agent/strandAgent.js';

const router = Router();

router.get('/generate', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res.status(400).json({ success: false, error: 'startDate and endDate query parameters are required' });
    }
    const result = await queryAgent('Generate comprehensive risk report for the specified date range', {
      type: 'report',
      startDate,
      endDate,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
