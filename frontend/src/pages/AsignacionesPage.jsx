import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, ClipboardList, AlertCircle, Loader2, Calendar } from 'lucide-react';
import {
  listAsignaciones,
  createAsignacion,
  updateAsignacion,
  removeAsignacion,
} from '../api/asignaciones';
import { listRutas } from '../api/rutas';
import { listCompactadores } from '../api/compactadores';
import { listUsuarios } from '../api/usuarios';

const ESTADO_BADGE = {
  planificada: 'badge-neutral',
  en_curso:    'badge-warning',
  completada:  'badge-success',
  cancelada:   'badge-ayudante',
};

const ESTADO_LABEL = {
  planificada: 'Planificada',
  en_curso:    'En curso',
  completada:  'Completada',
  cancelada:   'Cancelada',
};

const todayISO = () => new Date().toISOString().slice(0, 10);

const formatFecha = (raw) => {
  if (!raw) return '—';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toISOString().slice(0, 10);
};

const EMPTY_FORM = {
  ruta_id: '',
  compactador_id: '',
  chofer_id: '',
  ayudante_id: '',
  fecha: todayISO(),
  estado: 'planificada',
  observaciones: '',
};

const AsignacionesPage = () => {
  const [asignaciones, setAsignaciones] = useState([]);
  const [rutas, setRutas] = useState([]);
  const [compactadores, setCompactadores] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  const [filtroFecha, setFiltroFecha] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');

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
      const filters = {};
      if (filtroFecha) filters.fecha = filtroFecha;
      if (filtroEstado) filters.estado = filtroEstado;
      const [a, r, c, u] = await Promise.all([
        listAsignaciones(filters),
        listRutas({ activo: true }),
        listCompactadores({ estado: 'operativo' }),
        listUsuarios(),
      ]);
      setAsignaciones(a || []);
      setRutas(r || []);
      setCompactadores(c || []);
      setUsuarios(u || []);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cargar la información.');
    } finally {
      setLoading(false);
    }
  }, [filtroFecha, filtroEstado]);

  useEffect(() => { cargar(); }, [cargar]);

  const choferes = useMemo(
    () => usuarios.filter((u) => u.activo && (u.rol === 'admin' || u.rol === 'chofer')),
    [usuarios]
  );
  const ayudantes = useMemo(
    () => usuarios.filter((u) => u.activo && (u.rol === 'ayudante' || u.rol === 'chofer')),
    [usuarios]
  );

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      ruta_id: rutas[0]?.id || '',
      compactador_id: compactadores[0]?.id || '',
      chofer_id: choferes[0]?.id || '',
    });
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (a) => {
    setEditing(a);
    setForm({
      ruta_id: a.ruta_id,
      compactador_id: a.compactador_id,
      chofer_id: a.chofer_id,
      ayudante_id: a.ayudante_id || '',
      fecha: formatFecha(a.fecha),
      estado: a.estado,
      observaciones: a.observaciones || '',
    });
    setFormError('');
    setShowForm(true);
  };

  const cancel = () => {
    setShowForm(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleField = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const payload = {
        ruta_id: Number(form.ruta_id),
        compactador_id: Number(form.compactador_id),
        chofer_id: Number(form.chofer_id),
        ayudante_id: form.ayudante_id ? Number(form.ayudante_id) : null,
        fecha: form.fecha,
        estado: form.estado,
        observaciones: form.observaciones,
      };
      if (editing) {
        await updateAsignacion(editing.id, payload);
      } else {
        await createAsignacion(payload);
      }
      cancel();
      await cargar();
    } catch (err) {
      const data = err.response?.data;
      if (data?.code === 'CONFLICT_FECHA_COMPACTADOR') {
        setFormError(`${data.message}. Elige otro compactador o cambia la fecha.`);
      } else {
        setFormError(data?.message || 'No se pudo guardar la asignación.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (a) => {
    const ok = window.confirm(`¿Eliminar la asignación de ${a.compactador_placa} para ${formatFecha(a.fecha)}?`);
    if (!ok) return;
    try {
      await removeAsignacion(a.id);
      await cargar();
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo eliminar.');
    }
  };

  const setHoy = () => setFiltroFecha(todayISO());
  const limpiarFiltros = () => { setFiltroFecha(''); setFiltroEstado(''); };

  return (
    <>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Asignaciones</h2>
            <p>Programación diaria: qué compactador y qué chofer cubren cada ruta.</p>
          </div>
          <button
            type="button"
            className="primary-btn"
            onClick={openCreate}
            disabled={rutas.length === 0 || compactadores.length === 0 || choferes.length === 0}
          >
            <Plus size={16} /> Nueva asignación
          </button>
        </div>
      </header>

      <section className="form-card" style={{ paddingTop: 18, paddingBottom: 18 }}>
        <div className="form-row" style={{ alignItems: 'flex-end' }}>
          <label>
            Filtrar por fecha
            <input type="date" value={filtroFecha} onChange={(e) => setFiltroFecha(e.target.value)} />
          </label>
          <label>
            Estado
            <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
              <option value="">Todos</option>
              <option value="planificada">Planificada</option>
              <option value="en_curso">En curso</option>
              <option value="completada">Completada</option>
              <option value="cancelada">Cancelada</option>
            </select>
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="secondary-btn" onClick={setHoy}>
              <Calendar size={14} /> Hoy
            </button>
            <button type="button" className="secondary-btn" onClick={limpiarFiltros}>Limpiar</button>
          </div>
        </div>
      </section>

      {(rutas.length === 0 || compactadores.length === 0 || choferes.length === 0) && (
        <section className="empty-state">
          <div className="empty-state-icon"><ClipboardList size={28} /></div>
          <h3>Faltan datos para asignar</h3>
          <p>
            Necesitas al menos: <strong>1 ruta activa</strong>, <strong>1 compactador operativo</strong> y{' '}
            <strong>1 usuario chofer/admin activo</strong>.
          </p>
        </section>
      )}

      {showForm && (
        <section className="form-card">
          <h3>
            <ClipboardList size={20} />
            {editing ? 'Editar asignación' : 'Nueva asignación'}
          </h3>
          <form onSubmit={handleSubmit} className="usuario-form">
            <div className="form-row">
              <label>
                Ruta *
                <select value={form.ruta_id} onChange={handleField('ruta_id')} required>
                  <option value="">— Selecciona —</option>
                  {rutas.map((r) => (
                    <option key={r.id} value={r.id}>{r.nombre} ({r.zona_nombre})</option>
                  ))}
                </select>
              </label>
              <label>
                Compactador *
                <select value={form.compactador_id} onChange={handleField('compactador_id')} required>
                  <option value="">— Selecciona —</option>
                  {compactadores.map((c) => (
                    <option key={c.id} value={c.id}>{c.placa} ({c.modelo || 's/m'})</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-row">
              <label>
                Chofer *
                <select value={form.chofer_id} onChange={handleField('chofer_id')} required>
                  <option value="">— Selecciona —</option>
                  {choferes.map((u) => (
                    <option key={u.id} value={u.id}>{u.nombres} {u.apellidos} ({u.rol})</option>
                  ))}
                </select>
              </label>
              <label>
                Ayudante
                <select value={form.ayudante_id} onChange={handleField('ayudante_id')}>
                  <option value="">— Ninguno —</option>
                  {ayudantes.filter((u) => String(u.id) !== String(form.chofer_id)).map((u) => (
                    <option key={u.id} value={u.id}>{u.nombres} {u.apellidos} ({u.rol})</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-row">
              <label>
                Fecha *
                <input type="date" value={form.fecha} onChange={handleField('fecha')} required />
              </label>
              <label>
                Estado *
                <select value={form.estado} onChange={handleField('estado')}>
                  <option value="planificada">Planificada</option>
                  <option value="en_curso">En curso</option>
                  <option value="completada">Completada</option>
                  <option value="cancelada">Cancelada</option>
                </select>
              </label>
            </div>
            <div className="form-row">
              <label style={{ gridColumn: '1 / -1' }}>
                Observaciones
                <textarea value={form.observaciones} onChange={handleField('observaciones')} rows={2} placeholder="Notas del turno (opcional)" />
              </label>
            </div>

            {formError && (
              <p className="form-error"><AlertCircle size={16} /> <span>{formError}</span></p>
            )}

            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={cancel} disabled={submitting}>Cancelar</button>
              <button type="submit" className="primary-btn" disabled={submitting}>
                {submitting ? (<><Loader2 size={16} className="spin" /> Guardando…</>) : (editing ? 'Guardar cambios' : 'Crear asignación')}
              </button>
            </div>
          </form>
        </section>
      )}

      {loading && <p className="loading-text"><Loader2 size={16} className="spin" /> Cargando asignaciones…</p>}
      {error && !loading && (
        <p className="form-error"><AlertCircle size={16} /> <span>{error}</span></p>
      )}

      {!loading && !error && asignaciones.length === 0 && (
        <section className="empty-state">
          <div className="empty-state-icon"><ClipboardList size={28} /></div>
          <h3>Sin asignaciones</h3>
          <p>Crea la primera asignación con el botón "Nueva asignación".</p>
        </section>
      )}

      {!loading && asignaciones.length > 0 && (
        <section className="table-card">
          <table className="usuarios-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Ruta</th>
                <th>Compactador</th>
                <th>Chofer / Ayudante</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {asignaciones.map((a) => (
                <tr key={a.id}>
                  <td><strong>{formatFecha(a.fecha)}</strong></td>
                  <td>
                    {a.ruta_nombre}
                    <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{a.zona_nombre}</div>
                  </td>
                  <td><code style={{ fontSize: 13 }}>{a.compactador_placa}</code></td>
                  <td>
                    {a.chofer_nombres} {a.chofer_apellidos}
                    {a.ayudante_nombres && (
                      <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                        + {a.ayudante_nombres} {a.ayudante_apellidos}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${ESTADO_BADGE[a.estado]}`}>
                      <span className="dot"></span>{ESTADO_LABEL[a.estado]}
                    </span>
                  </td>
                  <td>
                    <div className="action-group">
                      <button type="button" className="secondary-btn small" onClick={() => openEdit(a)}>
                        <Pencil size={13} /> Editar
                      </button>
                      <button type="button" className="danger-btn small" onClick={() => handleDelete(a)}>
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

export default AsignacionesPage;
