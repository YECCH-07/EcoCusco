import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Truck, AlertCircle, RefreshCw, WifiOff } from 'lucide-react';
import { ultimasPosiciones } from '../api/gps';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const CUSCO_CENTER = [-13.5320, -71.9675];
const DEFAULT_ZOOM = 13;
const POLL_INTERVAL_MS = 30000;
const FRESH_THRESHOLD_MIN = 5;
const STALE_THRESHOLD_MIN = 30;

const truckIcon = (color) =>
  L.divIcon({
    className: 'truck-marker',
    html: `<div class="truck-marker-inner" style="background:${color}"></div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });

const FRESH_COLOR  = '#10b981';
const STALE_COLOR  = '#f59e0b';
const OFFLINE_COLOR = '#94a3b8';

const ageMinutes = (fixAt) => {
  if (!fixAt) return null;
  const fixMs = new Date(fixAt).getTime();
  if (Number.isNaN(fixMs)) return null;
  return (Date.now() - fixMs) / 60000;
};

const classify = (fixAt) => {
  const mins = ageMinutes(fixAt);
  if (mins === null) return { label: 'Sin señal', color: OFFLINE_COLOR, status: 'offline' };
  if (mins <= FRESH_THRESHOLD_MIN) return { label: 'En línea', color: FRESH_COLOR, status: 'fresh' };
  if (mins <= STALE_THRESHOLD_MIN) return { label: 'Posición antigua', color: STALE_COLOR, status: 'stale' };
  return { label: 'Sin señal reciente', color: OFFLINE_COLOR, status: 'offline' };
};

const formatAge = (fixAt) => {
  const m = ageMinutes(fixAt);
  if (m === null) return '—';
  if (m < 1) return 'hace segundos';
  if (m < 60) return `hace ${Math.round(m)} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h} h`;
  return `hace ${Math.floor(h / 24)} días`;
};

const FitToMarkers = ({ points }) => {
  const map = useMap();
  const initialDone = useRef(false);
  useEffect(() => {
    if (initialDone.current || !points || points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 15);
    } else {
      const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [40, 40] });
    }
    initialDone.current = true;
  }, [points, map]);
  return null;
};

const MapaCompactadores = ({ height = 460 }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const intervalRef = useRef(null);

  const cargar = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await ultimasPosiciones();
      setItems(data || []);
      setLastUpdated(new Date());
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cargar el mapa.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
    intervalRef.current = setInterval(() => cargar(true), POLL_INTERVAL_MS);
    return () => clearInterval(intervalRef.current);
  }, []);

  const conPosicion = useMemo(
    () => items.filter((x) => x.lat !== null && x.lng !== null),
    [items]
  );

  const counters = useMemo(() => {
    const fresh = items.filter((x) => classify(x.fix_at).status === 'fresh').length;
    const offline = items.length - fresh;
    return { fresh, offline, total: items.length };
  }, [items]);

  return (
    <section className="mapa-compactadores">
      <div className="mapa-toolbar">
        <div className="mapa-hint">
          <Truck size={14} />
          {counters.total === 0
            ? 'Sin compactadores registrados'
            : <>Flota: <strong>{counters.fresh}</strong> en línea / <strong>{counters.total}</strong> total</>}
        </div>
        <div className="mapa-actions">
          {lastUpdated && (
            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
              Actualizado: {lastUpdated.toLocaleTimeString('es-PE', { hour12: false })}
            </span>
          )}
          <button type="button" className="secondary-btn small" onClick={() => cargar()} disabled={loading}>
            <RefreshCw size={13} className={loading ? 'spin' : ''} /> Refrescar
          </button>
        </div>
      </div>

      {error && (
        <p className="form-error" style={{ margin: '12px 16px' }}>
          <AlertCircle size={16} /> <span>{error}</span>
        </p>
      )}

      <div className="mapa-container" style={{ height }}>
        <MapContainer center={CUSCO_CENTER} zoom={DEFAULT_ZOOM} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitToMarkers points={conPosicion} />
          {conPosicion.map((c) => {
            const cls = classify(c.fix_at);
            return (
              <Marker
                key={c.compactador_id}
                position={[Number(c.lat), Number(c.lng)]}
                icon={truckIcon(cls.color)}
              >
                <Popup>
                  <div style={{ minWidth: 180 }}>
                    <strong>{c.placa}</strong>
                    {c.modelo && <div style={{ color: '#64748b' }}>{c.modelo}</div>}
                    <hr style={{ margin: '6px 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />
                    <div style={{ fontSize: 12 }}>
                      <div><strong>Estado:</strong> {c.estado}</div>
                      <div><strong>Velocidad:</strong> {c.velocidad_kmh ?? '—'} km/h</div>
                      <div><strong>Última señal:</strong> {formatAge(c.fix_at)}</div>
                      <div style={{ marginTop: 4, color: cls.color, fontWeight: 600 }}>● {cls.label}</div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {!loading && items.length > 0 && (
        <div className="mapa-legend">
          <span><span className="legend-dot" style={{ background: FRESH_COLOR }} /> En línea (&lt;5 min)</span>
          <span><span className="legend-dot" style={{ background: STALE_COLOR }} /> Antiguo (5–30 min)</span>
          <span><span className="legend-dot" style={{ background: OFFLINE_COLOR }} /> <WifiOff size={11} /> Sin señal</span>
        </div>
      )}
    </section>
  );
};

export default MapaCompactadores;
