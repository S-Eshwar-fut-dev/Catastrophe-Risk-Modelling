import { CloudLightning, Waves, Activity } from 'lucide-react';

const iconMap = {
  cyclone: CloudLightning,
  flood: Waves,
  earthquake: Activity,
};

const colorMap = {
  cyclone: '#6B46C1',
  flood: '#2B6CB0',
  earthquake: '#C05621',
};

export default function HazardIcon({ type, size = 16 }) {
  const Icon = iconMap[type] || Activity;
  return <Icon size={size} style={{ color: colorMap[type] || '#718096' }} />;
}
