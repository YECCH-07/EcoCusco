import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Truck, AlertCircle, Loader2 } from 'lucide-react';
import {
  listCompactadores,
  createCompactador,
  updateCompactador,
  removeCompactador,
} from '../api/compactadores';

const EMPTY_FORM = {
  placa: '',
  modelo: '',
  marca: '',
  anio: '',
  capacidad_m3: '',
  imei_gps: '',
  estado: 'operativo',
  observaciones: '',
};

const ESTADO_LABEL = {
  operativo: 'Operativo',
  mantenimiento: 'Mantenimiento',
  fuera_servicio: 'Fuera de servicio',
};

const ESTADO_BADGE = {
  operativo: 'badge-success',
  mantenimiento: 'badge-warning',
  fuera_servicio: 'badge-neutral',
};

const CompactadoresPage = () => {
  const [compactadores, setCompactadores] = useState([]);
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
      const data = await listCompactadores();
      setCompactadores(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cargar la flota.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      placa: c.placa || '',
      modelo: c.modelo || '',
      marca: c.marca || '',
      anio: c.anio || '',
      capacidad_m3: c.capacidad_m3 || '',
      imei_gps: c.imei_gps || '',
      estado: c.estado || 'operativo',
      observaciones: c.observaciones || '',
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
        ...form,
        placa: form.placa.toUpperCase().trim(),
        anio: form.anio ? Number(form.anio) : null,
        capacidad_m3: form.capacidad_m3 ? Number(form.capacidad_m3) : null,
        imei_gps: form.imei_gps.trim() || null,
      };
      if (editing) {
        await updateCompactador(editing.id, payload);
      } else {
        await createCompactador(payload);
      }
      cancel();
      await cargar();
    } catch (err) {
      setFormError(err.response?.data?.message || 'No se pudo guardar el compactador.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (c) => {
    const ok = window.confirm(`¿Eliminar el compactador ${c.placa}?`);
    if (!ok) return;
    try {
      await removeCompactador(c.id);
      await cargar();
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo eliminar.');
    }
  };

  return (
    <>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Compactadores</h2>
            <p>Flota de camiones recolectores e información de su dispositivo GPS.</p>
          </div>
          <button type="button" className="primary-btn" onClick={openCreate}>
            <Plus size={16} /> Nuevo compactador
          </button>
        </div>
      </header>

      {showForm && (
        <section className="form-card">
          <h3>
            <Truck size={20} />
            {editing ? `Editar compactador: ${editing.placa}` : 'Nuevo compactador'}
          </h3>
          <form onSubmit={handleSubmit} className="usuario-form">
            <div className="form-row">
              <label>
                Placa *
                <input value={form.placa} onChange={handleField('placa')} required placeholder="X1A-007" maxLength={15} style={{ textTransform: 'uppercase' }} />
              </label>
              <label>
                Estado *
                <select value={form.estado} onChange={handleField('estado')}>
                  <option value="operativo">Operativo</option>
                  <option value="mantenimiento">Mantenimiento</option>
                  <option value="fuera_servicio">Fuera de servicio</option>
                </select>
              </label>
            </div>
            <div className="form-row">
              <label>Marca<input value={form.marca} onChange={handleField('marca')} placeholder="Hino, Volvo..." /></label>
              <label>Modelo<input value={form.modelo} onChange={handleField('modelo')} placeholder="FE 1417" /></label>
              <label>Año<input type="number" value={form.anio} onChange={handleField('anio')} min={1980} max={2100} /></label>
              <label>Capacidad (m³)<input type="number" step="0.5" value={form.capacidad_m3} onChange={handleField('capacidad_m3')} min={0} max={100} /></label>
            </div>
            <div className="form-row">
              <label>
                IMEI GPS (Coban 303G)
                <input
                  value={form.imei_gps}
                  onChange={handleField('imei_gps')}
                  placeholder="15 dígitos"
                  pattern="\d{15}"
                  maxLength={15}
                />
              </label>
            </div>
            <div className="form-row">
              <label style={{ gridColumn: '1 / -1' }}>
                Observaciones
                <textarea value={form.observaciones} onChange={handleField('observaciones')} rows={2} placeholder="Notas, historial, etc." />
              </label>
            </div>

            {formError && (
              <p className="form-error"><AlertCircle size={16} /> <span>{formError}</span></p>
            )}

            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={cancel} disabled={submitting}>Cancelar</button>
              <button type="submit" className="primary-btn" disabled={submitting}>
                {submitting ? (<><Loader2 size={16} className="spin" /> Guardando…</>) : (editing ? 'Guardar cambios' : 'Crear compactador')}
              </button>
            </div>
          </form>
        </section>
      )}

      {loading && <p className="loading-text"><Loader2 size={16} className="spin" /> Cargando flota…</p>}
      {error && !loading && (
        <p className="form-error"><AlertCircle size={16} /> <span>{error}</span></p>
      )}

      {!loading && !error && compactadores.length === 0 && (
        <section className="empty-state">
          <div className="empty-state-icon"><Truck size={28} /></div>
          <h3>Sin compactadores registrados</h3>
          <p>Registra el primer vehículo con el botón "Nuevo compactador".</p>
        </section>
      )}

      {!loading && compactadores.length > 0 && (
        <section className="table-card">
          <table className="usuarios-table">
            <thead>
              <tr>
                <th>Placa</th>
                <th>Marca / Modelo</th>
                <th>Año</th>
                <th>Capacidad</th>
                <th>IMEI GPS</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {compactadores.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.placa}</strong></td>
                  <td>
                    {c.marca || '—'} {c.modelo && <span style={{ color: 'var(--text-secondary)' }}>· {c.modelo}</span>}
                  </td>
                  <td>{c.anio || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                  <td>{c.capacidad_m3 ? `${c.capacidad_m3} m³` : <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                  <td>
                    {c.imei_gps
                      ? <code style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{c.imei_gps}</code>
                      : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td>
                    <span className={`badge ${ESTADO_BADGE[c.estado]}`}>
                      <span className="dot"></span>{ESTADO_LABEL[c.estado]}
                    </span>
                  </td>
                  <td>
                    <div className="action-group">
                      <button type="button" className="secondary-btn small" onClick={() => openEdit(c)}>
                        <Pencil size={13} /> Editar
                      </button>
                      <button type="button" className="danger-btn small" onClick={() => handleDelete(c)}>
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

export default CompactadoresPage;
