import React, { useCallback, useEffect, useState } from 'react';
import { Truck, Route as RouteIcon, MapPin, ClipboardList } from 'lucide-react';
import MapaCompactadores from '../components/MapaCompactadores';
import { listCompactadores } from '../api/compactadores';
import { listRutas } from '../api/rutas';
import { listZonas } from '../api/zonas';
import { listAsignaciones } from '../api/asignaciones';

const todayISO = () => new Date().toISOString().slice(0, 10);

const DashboardPage = ({ user }) => {
  const nombre = user?.nombres || user?.usuario || 'Administrador';
  const [kpis, setKpis] = useState({
    compactadores: { value: '—', subtitle: '' },
    rutas:         { value: '—', subtitle: '' },
    zonas:         { value: '—', subtitle: '' },
    asignaciones:  { value: '—', subtitle: '' },
  });
  const [loadingKpis, setLoadingKpis] = useState(true);

  const cargarKpis = useCallback(async () => {
    setLoadingKpis(true);
    try {
      const today = todayISO();
      const [compactadores, rutas, zonas, asignaciones] = await Promise.all([
        listCompactadores(),
        listRutas(),
        listZonas(),
        listAsignaciones({ fecha: today }),
      ]);
      const opCount = compactadores.filter((c) => c.estado === 'operativo').length;
      const rutasActivas = rutas.filter((r) => r.activo).length;
      const zonasActivas = zonas.filter((z) => z.activo).length;
      const enCurso = asignaciones.filter((a) => a.estado === 'en_curso').length;

      setKpis({
        compactadores: { value: opCount, subtitle: `de ${compactadores.length} totales` },
        rutas:         { value: rutasActivas, subtitle: `${rutas.length - rutasActivas} inactivas` },
        zonas:         { value: zonasActivas, subtitle: `${zonas.length} en el sistema` },
        asignaciones:  { value: asignaciones.length, subtitle: `${enCurso} en curso ahora` },
      });
    } catch (err) {
      // Mostrar dashes; el banner de la sesión maneja 401
    } finally {
      setLoadingKpis(false);
    }
  }, []);

  useEffect(() => { cargarKpis(); }, [cargarKpis]);

  const cards = [
    { icon: Truck,         label: 'Compactadores operativos', data: kpis.compactadores },
    { icon: RouteIcon,     label: 'Rutas activas',            data: kpis.rutas },
    { icon: MapPin,        label: 'Zonas activas',            data: kpis.zonas },
    { icon: ClipboardList, label: 'Asignaciones hoy',         data: kpis.asignaciones },
  ];

  return (
    <>
      <header className="page-header">
        <h2>Hola, {nombre} 👋</h2>
        <p>Resumen operativo de EcoCusco — {new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })}.</p>
      </header>

      <section className="kpi-grid">
        {cards.map(({ icon: Icon, label, data }) => (
          <div key={label} className="kpi-card">
            <div className="kpi-icon"><Icon size={20} /></div>
            <span className="kpi-label">{label}</span>
            <span className="kpi-value">{loadingKpis ? '…' : data.value}</span>
            <small>{loadingKpis ? ' ' : (data.subtitle || ' ')}</small>
          </div>
        ))}
      </section>

      <header className="page-header" style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 18 }}>Monitoreo en tiempo real</h2>
        <p>Última posición conocida de cada compactador. Se actualiza cada 30 segundos.</p>
      </header>

      <MapaCompactadores />
    </>
  );
};

export default DashboardPage;
