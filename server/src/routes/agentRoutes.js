import { Router } from 'express';
import { queryAgent } from '../agent/strandAgent.js';

const router = Router();

router.post('/query', async (req, res, next) => {
  try {
    const { prompt, context = {} } = req.body;
    if (!prompt) {
      return res.status(400).json({ success: false, error: 'Prompt is required' });
    }
    const result = await queryAgent(prompt, context);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
