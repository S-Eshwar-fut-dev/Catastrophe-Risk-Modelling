import dotenv from 'dotenv';
dotenv.config();

export default {
  port: parseInt(process.env.PORT || '5000', 10),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  chromaUrl: process.env.CHROMA_URL || 'http://localhost:8000',
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION || 'us-east-1',
  },
  weatherApi: {
    key: process.env.WEATHER_API_KEY,
    url: process.env.WEATHER_API_URL || 'https://api.weatherapi.com/v1',
  },
  gisFeedUrl: process.env.GIS_FEED_URL,
  useMockAgent: process.env.USE_MOCK_AGENT === 'true',
  mockLatencyMs: parseInt(process.env.MOCK_LATENCY_MS || '800', 10),
};
