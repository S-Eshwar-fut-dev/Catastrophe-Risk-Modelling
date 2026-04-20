import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

export default function HeatmapLayer({ points }) {
  const map = useMap();
  const layerRef = useRef(null);

  useEffect(() => {
    if (!points || points.length === 0) return;

    if (layerRef.current) {
      map.removeLayer(layerRef.current);
    }

    const heatData = points.map((p) => [p.lat, p.lng, p.intensity || 0.5]);

    try {
      layerRef.current = L.heatLayer(heatData, {
        radius: 30,
        blur: 20,
        maxZoom: 10,
        max: 1.0,
        gradient: {
          0.2: '#E8EDF8',
          0.4: '#00A3E0',
          0.6: '#0033A0',
          0.8: '#C05621',
          1.0: '#C53030',
        },
      }).addTo(map);
    } catch {
      console.warn('Heatmap layer not available');
    }

    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
      }
    };
  }, [map, points]);

  return null;
}
