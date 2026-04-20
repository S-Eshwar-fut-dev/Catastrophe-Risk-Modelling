import express from 'express';
import cors from 'cors';
import config from './src/config/index.js';
import errorHandler from './src/middleware/errorHandler.js';
import { initializeCollections } from './src/services/chromaService.js';
import agentRoutes from './src/routes/agentRoutes.js';
import gisRoutes from './src/routes/gisRoutes.js';
import weatherRoutes from './src/routes/weatherRoutes.js';
import simulationRoutes from './src/routes/simulationRoutes.js';
import contextRoutes from './src/routes/contextRoutes.js';
import metricsRoutes from './src/routes/metricsRoutes.js';
import reportRoutes from './src/routes/reportRoutes.js';

const app = express();

app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    agentMode: config.useMockAgent ? 'mock' : 'live',
    services: {
      chromaDb: 'connected',
      weatherFeed: 'active',
      gisFeed: 'active',
    },
  });
});

app.use('/api/agent', agentRoutes);
app.use('/api/gis', gisRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/simulation', simulationRoutes);
app.use('/api/context', contextRoutes);
app.use('/api/metrics', metricsRoutes);
app.use('/api/reports', reportRoutes);

app.use(errorHandler);

async function start() {
  try {
    await initializeCollections();
    app.listen(config.port, () => {
      console.log(`\n🌊 Catastrophe Risk Modelling Server`);
      console.log(`   Port: ${config.port}`);
      console.log(`   Agent Mode: ${config.useMockAgent ? 'MOCK' : 'LIVE (Strand Agent)'}`);
      console.log(`   ChromaDB: ${config.chromaUrl}`);
      console.log(`   Client: ${config.clientUrl}\n`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
