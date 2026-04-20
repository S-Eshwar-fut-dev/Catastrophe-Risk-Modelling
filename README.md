# CatRisk AI — Catastrophe Risk Modelling Platform

AI-powered catastrophe risk modelling platform for insurance underwriters and reinsurance analysts. Predicts natural hazards (Floods, Earthquakes, Cyclones) and outputs actionable insurance metrics in real time.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js (Vite) |
| Backend | Node.js + Express.js |
| AI Agent | AWS Strands Agent SDK (RAG-based) |
| Vector DB | ChromaDB (local) |
| Maps | Leaflet + react-leaflet |
| Charts | Recharts |
| Data Sources | Weather API + GIS Feed (mock generators included) |

## Quick Start

### Prerequisites
- Node.js 20+
- Docker (optional, for ChromaDB)

### 1. Start ChromaDB (optional)
```bash
docker-compose up -d
```

### 2. Start Backend
```bash
cd server
npm install
npm run dev
```
Server starts on `http://localhost:5000`

### 3. Start Frontend
```bash
cd client
npm install
npm run dev
```
Client starts on `http://localhost:5173`

## Architecture Decisions

### Mock Agent Layer
The platform ships with `USE_MOCK_AGENT=true` by default. The mock layer:
- Mirrors the exact tool/prompt architecture of the live Strands Agent
- All 5 agent tools (weather, GIS, ChromaDB query, PML calculator, report generator) have full Zod schemas
- Dashboard metrics include ±2-5% variance on each refresh cycle
- Cyclone trajectories shift realistically with the time slider
- PML simulations produce intensity-dependent results

**To switch to live agent**: Set `USE_MOCK_AGENT=false` in `server/.env` and provide valid AWS credentials.

### Mock Data
- **Cyclone Amara**: Category 4 cyclone tracking across Bay of Bengal
- **Ganges Delta Flooding**: 5 active flood zones with rising river levels
- **Nankai Trough Seismics**: Earthquake cluster along Japanese fault line
- **92 insured assets** across 5 regions (Bay of Bengal, Ganges Delta, Japan Pacific, Florida, Caribbean)

### ChromaDB Fallback
If ChromaDB server is unavailable, the backend automatically falls back to an in-memory store with identical API surface.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | System health check |
| POST | `/api/agent/query` | Raw agent query |
| GET | `/api/metrics/dashboard` | All 10 dashboard metrics |
| GET | `/api/gis/assets` | Insured asset coordinates |
| GET | `/api/weather/current` | Current weather snapshot |
| GET | `/api/weather/forecast?hours=24` | Weather forecast |
| POST | `/api/simulation/run` | PML simulation |
| POST | `/api/context/upload` | Upload org data |
| GET | `/api/context/stats` | ChromaDB stats |
| GET | `/api/reports/generate?startDate=...&endDate=...` | Generate report |

## Pages

1. **Dashboard** — 10 auto-refreshing metric cards
2. **Interactive Map** — Heatmap + trajectories + time slider
3. **PML Simulation** — What-if sandbox with comparison view
4. **Risk & Policy Insights** — AI insight feed + agent chat
5. **Organization Context** — Data upload + ChromaDB management
6. **Reports & Export** — Charts, tables, PDF export
