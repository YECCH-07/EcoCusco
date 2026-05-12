import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Power, Trash2, MapPin, AlertCircle, Loader2 } from 'lucide-react';
import { listZonas, createZona, updateZona, removeZona } from '../api/zonas';

const EMPTY_FORM = { nombre: '', descripcion: '' };

const ZonasPage = () => {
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
      const data = await listZonas();
      setZonas(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudieron cargar las zonas.');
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

  const openEdit = (zona) => {
    setEditing(zona);
    setForm({ nombre: zona.nombre, descripcion: zona.descripcion || '' });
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
      if (editing) {
        await updateZona(editing.id, form);
      } else {
        await createZona(form);
      }
      cancel();
      await cargar();
    } catch (err) {
      setFormError(err.response?.data?.message || 'No se pudo guardar la zona.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActivo = async (zona) => {
    try {
      await updateZona(zona.id, { activo: !zona.activo });
      await cargar();
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo cambiar el estado.');
    }
  };

  const handleDelete = async (zona) => {
    const ok = window.confirm(`¿Eliminar la zona "${zona.nombre}"? Esta acción no se puede deshacer.`);
    if (!ok) return;
    try {
      await removeZona(zona.id);
      await cargar();
    } catch (err) {
      const data = err.response?.data;
      if (data?.code === 'HAS_REFERENCES') {
        const desactivar = window.confirm(`${data.message}\n\n¿Deseas desactivarla en su lugar?`);
        if (desactivar) await toggleActivo(zona);
      } else {
        alert(data?.message || 'No se pudo eliminar la zona.');
      }
    }
  };

  return (
    <>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Zonas de recolección</h2>
            <p>Sectores en los que se divide la ciudad para organizar la recolección.</p>
          </div>
          <button type="button" className="primary-btn" onClick={openCreate}>
            <Plus size={16} /> Nueva zona
          </button>
        </div>
      </header>

      {showForm && (
        <section className="form-card">
          <h3>
            <MapPin size={20} />
            {editing ? `Editar zona: ${editing.nombre}` : 'Nueva zona'}
          </h3>
          <form onSubmit={handleSubmit} className="usuario-form">
            <div className="form-row">
              <label>
                Nombre *
                <input
                  value={form.nombre}
                  onChange={handleField('nombre')}
                  required
                  minLength={3}
                  maxLength={120}
                  placeholder="Ej. San Cristóbal"
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                Descripción
                <textarea
                  value={form.descripcion}
                  onChange={handleField('descripcion')}
                  rows={3}
                  placeholder="Notas sobre el sector (opcional)"
                />
              </label>
            </div>
            {formError && (
              <p className="form-error"><AlertCircle size={16} /> <span>{formError}</span></p>
            )}
            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={cancel} disabled={submitting}>Cancelar</button>
              <button type="submit" className="primary-btn" disabled={submitting}>
                {submitting ? (<><Loader2 size={16} className="spin" /> Guardando…</>) : (editing ? 'Guardar cambios' : 'Crear zona')}
              </button>
            </div>
          </form>
        </section>
      )}

      {loading && <p className="loading-text"><Loader2 size={16} className="spin" /> Cargando zonas…</p>}
      {error && !loading && (
        <p className="form-error"><AlertCircle size={16} /> <span>{error}</span></p>
      )}

      {!loading && !error && zonas.length === 0 && (
        <section className="empty-state">
          <div className="empty-state-icon"><MapPin size={28} /></div>
          <h3>Sin zonas registradas</h3>
          <p>Crea la primera zona con el botón "Nueva zona".</p>
        </section>
      )}

      {!loading && zonas.length > 0 && (
        <section className="table-card">
          <table className="usuarios-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {zonas.map((z) => (
                <tr key={z.id} className={z.activo ? '' : 'row-inactive'}>
                  <td><strong>{z.nombre}</strong></td>
                  <td>{z.descripcion || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                  <td>
                    <span className={`badge ${z.activo ? 'badge-success' : 'badge-neutral'}`}>
                      {z.activo ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td>
                    <div className="action-group">
                      <button type="button" className="secondary-btn small" onClick={() => openEdit(z)}>
                        <Pencil size={13} /> Editar
                      </button>
                      <button type="button" className="secondary-btn small" onClick={() => toggleActivo(z)}>
                        <Power size={13} /> {z.activo ? 'Desactivar' : 'Activar'}
                      </button>
                      <button type="button" className="danger-btn small" onClick={() => handleDelete(z)}>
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

export default ZonasPage;
