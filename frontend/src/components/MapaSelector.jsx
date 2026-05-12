import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Undo2, Eraser, MapPin } from 'lucide-react';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const CUSCO_CENTER = [-13.5320, -71.9675];
const DEFAULT_ZOOM = 14;

const numberedIcon = (n) =>
  L.divIcon({
    className: 'mapa-marker',
    html: `<div class="mapa-marker-inner">${n}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

const ClickHandler = ({ onAdd, disabled }) => {
  useMapEvents({
    click: (e) => {
      if (disabled) return;
      onAdd({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
};

const FitToPoints = ({ points }) => {
  const map = useMap();
  useEffect(() => {
    if (!points || points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], DEFAULT_ZOOM);
      return;
    }
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [points, map]);
  return null;
};

const MapaSelector = ({ value = [], onChange, disabled = false, height = 380 }) => {
  const points = value;

  const handleAdd = (point) => {
    if (!onChange) return;
    onChange([...points, point]);
  };

  const removeLast = () => {
    if (!onChange) return;
    onChange(points.slice(0, -1));
  };

  const clearAll = () => {
    if (!onChange) return;
    if (points.length === 0) return;
    if (!window.confirm('¿Borrar todos los puntos del recorrido?')) return;
    onChange([]);
  };

  const polylinePositions = useMemo(() => points.map((p) => [Number(p.lat), Number(p.lng)]), [points]);
  const initialCenter = points.length > 0 ? [Number(points[0].lat), Number(points[0].lng)] : CUSCO_CENTER;

  return (
    <div className="mapa-selector">
      <div className="mapa-toolbar">
        <span className="mapa-hint">
          <MapPin size={14} />
          {disabled
            ? 'Vista de solo lectura'
            : 'Haz clic en el mapa para añadir un punto. Mínimo 2 puntos.'}
        </span>
        <div className="mapa-actions">
          <span className="mapa-count">
            <MapPin size={12} />
            {points.length} punto{points.length === 1 ? '' : 's'}
          </span>
          {!disabled && (
            <>
              <button type="button" className="secondary-btn small" onClick={removeLast} disabled={points.length === 0}>
                <Undo2 size={13} /> Quitar último
              </button>
              <button type="button" className="secondary-btn small" onClick={clearAll} disabled={points.length === 0}>
                <Eraser size={13} /> Limpiar
              </button>
            </>
          )}
        </div>
      </div>

      <div className="mapa-container" style={{ height }}>
        <MapContainer center={initialCenter} zoom={DEFAULT_ZOOM} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onAdd={handleAdd} disabled={disabled} />
          <FitToPoints points={points} />
          {polylinePositions.length >= 2 && (
            <Polyline positions={polylinePositions} pathOptions={{ color: '#059669', weight: 4, opacity: 0.85 }} />
          )}
          {points.map((p, idx) => (
            <Marker
              key={`${idx}-${p.lat}-${p.lng}`}
              position={[Number(p.lat), Number(p.lng)]}
              icon={numberedIcon(idx + 1)}
            />
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default MapaSelector;
