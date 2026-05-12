import React, { useCallback, useEffect, useState } from 'react';
import { Plus, UserPlus, UserX, Loader2, AlertCircle, Users } from 'lucide-react';
import {
  listUsuarios,
  createUsuario,
  deactivateUsuario,
} from '../api/usuarios';

const EMPTY_FORM = {
  usuario: '',
  password: '',
  nombres: '',
  apellidos: '',
  dni: '',
  telefono: '',
  rol: 'admin',
};

const UsuariosPage = ({ currentUser }) => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const cargar = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listUsuarios();
      setUsuarios(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudieron cargar los usuarios.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const handleField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await createUsuario(form);
      setForm(EMPTY_FORM);
      setShowForm(false);
      await cargar();
    } catch (err) {
      setFormError(err.response?.data?.message || 'No se pudo crear el usuario.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (id, usuario) => {
    if (currentUser?.id === id) return;
    const ok = window.confirm(`¿Desactivar al usuario "${usuario}"? No podrá iniciar sesión.`);
    if (!ok) return;
    try {
      await deactivateUsuario(id);
      await cargar();
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo desactivar el usuario.');
    }
  };

  return (
    <>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Usuarios</h2>
            <p>Administradores, choferes y ayudantes del sistema.</p>
          </div>
          <button
            type="button"
            className="primary-btn"
            onClick={() => { setShowForm(true); setFormError(''); }}
          >
            <Plus size={16} /> Nuevo usuario
          </button>
        </div>
      </header>

      {showForm && (
        <section className="form-card">
          <h3><UserPlus size={20} /> Crear usuario</h3>
          <form onSubmit={handleSubmit} className="usuario-form">
            <div className="form-row">
              <label>
                Usuario *
                <input value={form.usuario} onChange={handleField('usuario')} required minLength={3} maxLength={60} placeholder="ej. jperez" />
              </label>
              <label>
                Contraseña *
                <input type="password" value={form.password} onChange={handleField('password')} required minLength={8} placeholder="Mínimo 8 caracteres" />
              </label>
            </div>
            <div className="form-row">
              <label>Nombres *<input value={form.nombres} onChange={handleField('nombres')} required /></label>
              <label>Apellidos *<input value={form.apellidos} onChange={handleField('apellidos')} required /></label>
            </div>
            <div className="form-row">
              <label>DNI<input value={form.dni} onChange={handleField('dni')} maxLength={15} /></label>
              <label>Teléfono<input value={form.telefono} onChange={handleField('telefono')} maxLength={20} /></label>
              <label>
                Rol *
                <select value={form.rol} onChange={handleField('rol')}>
                  <option value="admin">Admin</option>
                  <option value="chofer">Chofer</option>
                  <option value="ayudante">Ayudante</option>
                </select>
              </label>
            </div>

            {formError && (
              <p className="form-error"><AlertCircle size={16} /> <span>{formError}</span></p>
            )}

            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }} disabled={submitting}>
                Cancelar
              </button>
              <button type="submit" className="primary-btn" disabled={submitting}>
                {submitting ? (<><Loader2 size={16} className="spin" /> Guardando…</>) : 'Guardar'}
              </button>
            </div>
          </form>
        </section>
      )}

      {loading && (
        <p className="loading-text"><Loader2 size={16} className="spin" /> Cargando usuarios…</p>
      )}
      {error && !loading && (
        <p className="form-error"><AlertCircle size={16} /> <span>{error}</span></p>
      )}

      {!loading && !error && usuarios.length === 0 && (
        <section className="empty-state">
          <div className="empty-state-icon"><Users size={28} /></div>
          <h3>Sin usuarios registrados</h3>
          <p>Crea el primer usuario con el botón "Nuevo usuario".</p>
        </section>
      )}

      {!loading && usuarios.length > 0 && (
        <section className="table-card">
          <table className="usuarios-table">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Nombre</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id} className={u.activo ? '' : 'row-inactive'}>
                  <td><strong>{u.usuario}</strong></td>
                  <td>{u.nombres} {u.apellidos}</td>
                  <td><span className={`badge badge-${u.rol}`}><span className="dot"></span>{u.rol}</span></td>
                  <td>
                    <span className={`badge ${u.activo ? 'badge-success' : 'badge-neutral'}`}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    {u.activo && currentUser?.id !== u.id && (
                      <button type="button" className="danger-btn" onClick={() => handleDeactivate(u.id, u.usuario)}>
                        <UserX size={14} /> Desactivar
                      </button>
                    )}
                    {currentUser?.id === u.id && <small style={{ color: 'var(--text-muted)' }}>(tú)</small>}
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

export default UsuariosPage;
