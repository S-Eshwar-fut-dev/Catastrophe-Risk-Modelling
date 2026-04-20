import { Router } from 'express';
import { getCurrentWeather, getWeatherForecast } from '../services/weatherService.js';

const router = Router();

router.get('/current', (req, res) => {
  const weather = getCurrentWeather();
  res.json({ success: true, data: weather });
});

router.get('/forecast', (req, res) => {
  const hours = parseInt(req.query.hours || '24', 10);
  const forecast = getWeatherForecast(Math.min(hours, 72));
  res.json({ success: true, data: forecast });
});

export default router;
