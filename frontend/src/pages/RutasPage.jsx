import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Power, Trash2, Route as RouteIcon, AlertCircle, Loader2 } from 'lucide-react';
import { listRutas, getRuta, createRuta, updateRuta, removeRuta } from '../api/rutas';
import { listZonas } from '../api/zonas';
import MapaSelector from '../components/MapaSelector';

const DIAS_OPCIONES = [
  { code: 'L', label: 'Lun' },
  { code: 'M', label: 'Mar' },
  { code: 'X', label: 'Mié' },
  { code: 'J', label: 'Jue' },
  { code: 'V', label: 'Vie' },
  { code: 'S', label: 'Sáb' },
  { code: 'D', label: 'Dom' },
];

const EMPTY_FORM = {
  nombre: '',
  zona_id: '',
  descripcion: '',
  hora_inicio: '',
  hora_fin: '',
  dias: [],
  puntos: [],
};

const sanitizeHora = (h) => (h ? h.substring(0, 5) : '');

const RutasPage = () => {
  const [rutas, setRutas] = useState([]);
  const [zonas, setZonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [rs, zs] = await Promise.all([listRutas(), listZonas()]);
      setRutas(rs || []);
      setZonas(zs || []);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cargar la información.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const zonasActivas = useMemo(() => zonas.filter((z) => z.activo), [zonas]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, zona_id: zonasActivas[0]?.id || '' });
    setFormError('');
    setShowForm(true);
  };

  const openEdit = async (rutaListItem) => {
    setFormError('');
    try {
      const ruta = await getRuta(rutaListItem.id);
      setEditing(ruta);
      setForm({
        nombre: ruta.nombre,
        zona_id: ruta.zona_id,
        descripcion: ruta.descripcion || '',
        hora_inicio: sanitizeHora(ruta.hora_inicio),
        hora_fin: sanitizeHora(ruta.hora_fin),
        dias: ruta.dias_semana ? ruta.dias_semana.split(',') : [],
        puntos: (ruta.puntos || []).map((p) => ({
          lat: Number(p.lat),
          lng: Number(p.lng),
        })),
      });
      setShowForm(true);
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo cargar el detalle.');
    }
  };

  const cancel = () => {
    setShowForm(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleField = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const toggleDia = (code) => {
    setForm((p) => ({
      ...p,
      dias: p.dias.includes(code) ? p.dias.filter((d) => d !== code) : [...p.dias, code],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (form.puntos.length > 0 && form.puntos.length < 2) {
      setFormError('La ruta debe tener al menos 2 puntos en el mapa, o ninguno.');
      return;
    }

    const ordenSemana = DIAS_OPCIONES.map((d) => d.code);
    const diasOrdenados = ordenSemana.filter((c) => form.dias.includes(c));

    const payload = {
      nombre: form.nombre,
      zona_id: Number(form.zona_id),
      descripcion: form.descripcion,
      hora_inicio: form.hora_inicio || null,
      hora_fin: form.hora_fin || null,
      dias_semana: diasOrdenados.length > 0 ? diasOrdenados.join(',') : null,
      puntos: form.puntos,
    };

    setSubmitting(true);
    try {
      if (editing) {
        await updateRuta(editing.id, payload);
      } else {
        await createRuta(payload);
      }
      cancel();
      await cargar();
    } catch (err) {
      setFormError(err.response?.data?.message || 'No se pudo guardar la ruta.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActivo = async (ruta) => {
    try {
      await updateRuta(ruta.id, { activo: !ruta.activo });
      await cargar();
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo cambiar el estado.');
    }
  };

  const handleDelete = async (ruta) => {
    const ok = window.confirm(`¿Eliminar la ruta "${ruta.nombre}"?`);
    if (!ok) return;
    try {
      await removeRuta(ruta.id);
      await cargar();
    } catch (err) {
      const data = err.response?.data;
      if (data?.code === 'HAS_REFERENCES') {
        const desactivar = window.confirm(`${data.message}\n\n¿Deseas desactivarla en su lugar?`);
        if (desactivar) await toggleActivo(ruta);
      } else {
        alert(data?.message || 'No se pudo eliminar la ruta.');
      }
    }
  };

  return (
    <>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Rutas de recolección</h2>
            <p>Recorridos planificados de los compactadores por cada zona.</p>
          </div>
          <button type="button" className="primary-btn" onClick={openCreate} disabled={zonasActivas.length === 0}>
            <Plus size={16} /> Nueva ruta
          </button>
        </div>
      </header>

      {!loading && zonasActivas.length === 0 && (
        <section className="empty-state">
          <div className="empty-state-icon"><RouteIcon size={28} /></div>
          <h3>Necesitas al menos una zona activa</h3>
          <p>Crea una zona primero antes de poder asociar rutas.</p>
        </section>
      )}

      {showForm && (
        <section className="form-card">
          <h3>
            <RouteIcon size={20} />
            {editing ? `Editar ruta: ${editing.nombre}` : 'Nueva ruta'}
          </h3>
          <form onSubmit={handleSubmit} className="usuario-form">
            <div className="form-row">
              <label>
                Nombre *
                <input value={form.nombre} onChange={handleField('nombre')} required minLength={3} placeholder="Ej. Ruta Centro Mañana" />
              </label>
              <label>
                Zona *
                <select value={form.zona_id} onChange={handleField('zona_id')} required>
                  <option value="">— Selecciona —</option>
                  {zonasActivas.map((z) => (
                    <option key={z.id} value={z.id}>{z.nombre}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-row">
              <label>Hora inicio<input type="time" value={form.hora_inicio} onChange={handleField('hora_inicio')} /></label>
              <label>Hora fin<input type="time" value={form.hora_fin} onChange={handleField('hora_fin')} /></label>
            </div>
            <div className="form-row">
              <label style={{ gridColumn: '1 / -1' }}>
                Días de la semana
                <div className="dias-toggles">
                  {DIAS_OPCIONES.map((d) => (
                    <button
                      key={d.code}
                      type="button"
                      className={`dia-toggle ${form.dias.includes(d.code) ? 'active' : ''}`}
                      onClick={() => toggleDia(d.code)}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </label>
            </div>
            <div className="form-row">
              <label style={{ gridColumn: '1 / -1' }}>
                Descripción
                <textarea value={form.descripcion} onChange={handleField('descripcion')} rows={2} placeholder="Notas sobre el recorrido (opcional)" />
              </label>
            </div>

            <div>
              <label style={{ fontWeight: 500, color: 'var(--slate-600)', fontSize: 12.5 }}>Recorrido en el mapa</label>
              <MapaSelector
                value={form.puntos}
                onChange={(puntos) => setForm((p) => ({ ...p, puntos }))}
              />
            </div>

            {formError && (
              <p className="form-error"><AlertCircle size={16} /> <span>{formError}</span></p>
            )}
            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={cancel} disabled={submitting}>Cancelar</button>
              <button type="submit" className="primary-btn" disabled={submitting}>
                {submitting ? (<><Loader2 size={16} className="spin" /> Guardando…</>) : (editing ? 'Guardar cambios' : 'Crear ruta')}
              </button>
            </div>
          </form>
        </section>
      )}

      {loading && <p className="loading-text"><Loader2 size={16} className="spin" /> Cargando rutas…</p>}
      {error && !loading && (
        <p className="form-error"><AlertCircle size={16} /> <span>{error}</span></p>
      )}

      {!loading && !error && rutas.length === 0 && zonasActivas.length > 0 && (
        <section className="empty-state">
          <div className="empty-state-icon"><RouteIcon size={28} /></div>
          <h3>Sin rutas registradas</h3>
          <p>Crea la primera ruta con el botón "Nueva ruta".</p>
        </section>
      )}

      {!loading && rutas.length > 0 && (
        <section className="table-card">
          <table className="usuarios-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Zona</th>
                <th>Horario</th>
                <th>Días</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rutas.map((r) => (
                <tr key={r.id} className={r.activo ? '' : 'row-inactive'}>
                  <td><strong>{r.nombre}</strong></td>
                  <td>{r.zona_nombre}</td>
                  <td>
                    {r.hora_inicio
                      ? `${sanitizeHora(r.hora_inicio)} – ${sanitizeHora(r.hora_fin) || '…'}`
                      : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td>{r.dias_semana || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                  <td>
                    <span className={`badge ${r.activo ? 'badge-success' : 'badge-neutral'}`}>
                      {r.activo ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td>
                    <div className="action-group">
                      <button type="button" className="secondary-btn small" onClick={() => openEdit(r)}>
                        <Pencil size={13} /> Editar
                      </button>
                      <button type="button" className="secondary-btn small" onClick={() => toggleActivo(r)}>
                        <Power size={13} /> {r.activo ? 'Desactivar' : 'Activar'}
                      </button>
                      <button type="button" className="danger-btn small" onClick={() => handleDelete(r)}>
                        <Trash2 size={13} /> Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
};

export default RutasPage;
