import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import CommandCenter from './pages/CommandCenter';
import HazardMap from './pages/HazardMap';
import RiskEngine from './pages/RiskEngine';
import DataManagement from './pages/DataManagement';

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<CommandCenter />} />
        <Route path="/map" element={<HazardMap />} />
        <Route path="/risk-engine" element={<RiskEngine />} />
        <Route path="/data" element={<DataManagement />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}
