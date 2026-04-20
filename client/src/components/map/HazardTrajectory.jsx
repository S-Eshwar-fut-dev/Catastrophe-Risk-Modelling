import { Polyline, Circle } from 'react-leaflet';

export default function HazardTrajectory({ trajectories, hazardType }) {
  if (!trajectories) return null;

  const elements = [];

  if ((hazardType === 'all' || hazardType === 'cyclone') && trajectories.cyclone) {
    const path = trajectories.cyclone.map((p) => [p.lat, p.lng]);
    if (path.length > 1) {
      elements.push(
        <Polyline key="cyclone-path" positions={path} pathOptions={{ color: '#6B46C1', weight: 3, dashArray: '8,6', opacity: 0.8 }} />
      );
    }
    if (trajectories.coneOfUncertainty && trajectories.cyclone.length > 0) {
      const last = trajectories.cyclone[trajectories.cyclone.length - 1];
      const cone = trajectories.coneOfUncertainty;
      elements.push(
        <Circle key="cone-24" center={[last.lat, last.lng]} radius={cone.radius24h * 1000} pathOptions={{ color: '#6B46C1', fillColor: '#6B46C1', fillOpacity: 0.06, weight: 1, dashArray: '4,4' }} />,
        <Circle key="cone-48" center={[last.lat, last.lng]} radius={cone.radius48h * 1000} pathOptions={{ color: '#6B46C1', fillColor: '#6B46C1', fillOpacity: 0.04, weight: 1, dashArray: '6,6' }} />,
        <Circle key="cone-72" center={[last.lat, last.lng]} radius={cone.radius72h * 1000} pathOptions={{ color: '#6B46C1', fillColor: '#6B46C1', fillOpacity: 0.02, weight: 1, dashArray: '8,8' }} />
      );
    }
    trajectories.cyclone.forEach((p, i) => {
      elements.push(
        <Circle key={`cyclone-dot-${i}`} center={[p.lat, p.lng]} radius={8000} pathOptions={{ color: '#6B46C1', fillColor: '#6B46C1', fillOpacity: 0.5, weight: 0 }} />
      );
    });
  }

  if ((hazardType === 'all' || hazardType === 'flood') && trajectories.floodZones) {
    trajectories.floodZones.forEach((zone, i) => {
      elements.push(
        <Circle key={`flood-${i}`} center={[zone.lat, zone.lng]} radius={zone.radiusKm * 1000} pathOptions={{ color: '#2B6CB0', fillColor: '#2B6CB0', fillOpacity: zone.intensity * 0.12, weight: 2, opacity: 0.6 }} />
      );
    });
  }

  if ((hazardType === 'all' || hazardType === 'earthquake') && trajectories.faultLines) {
    trajectories.faultLines.forEach((fault, i) => {
      const path = fault.points.map((p) => [p.lat, p.lng]);
      elements.push(
        <Polyline key={`fault-${i}`} positions={path} pathOptions={{ color: '#C05621', weight: 3, opacity: 0.6, dashArray: '12,6' }} />
      );
    });
    if (trajectories.seismicEvents) {
      trajectories.seismicEvents.forEach((quake, i) => {
        const radius = quake.magnitude * 15000;
        elements.push(
          <Circle key={`quake-${i}`} center={[quake.lat, quake.lng]} radius={radius} pathOptions={{ color: '#C05621', fillColor: '#C05621', fillOpacity: 0.08, weight: 2 }} />,
          <Circle key={`quake-epi-${i}`} center={[quake.lat, quake.lng]} radius={5000} pathOptions={{ color: '#C05621', fillColor: '#C05621', fillOpacity: 0.4, weight: 0 }} />
        );
      });
    }
  }

  return <>{elements}</>;
}
