import React, { useState } from 'react';
import { User, Lock, Eye, EyeOff, LogIn, AlertCircle, Leaf } from 'lucide-react';
import { login as loginApi } from '../api/auth';

const LoginForm = ({ onLoginSuccess }) => {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { token, user } = await loginApi(usuario, password);
      onLoginSuccess(token, user);
    } catch (err) {
      const message = err.response?.data?.message || 'No se pudo iniciar sesión. Verifica tu conexión.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-header">
          <div className="logo-box">
            <Leaf size={30} strokeWidth={2.2} />
          </div>
          <h1>EcoCusco</h1>
          <p>Gestión Inteligente de Residuos</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="field-group">
            <label>Usuario</label>
            <div className="input-wrap">
              <User size={18} />
              <input
                type="text"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                required
                placeholder="Ingresa tu usuario"
                autoComplete="username"
                disabled={loading}
              />
            </div>
          </div>

          <div className="field-group">
            <label>Contraseña</label>
            <div className="input-wrap">
              <Lock size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                autoComplete="current-password"
                disabled={loading}
              />
              <button
                type="button"
                className="input-icon-btn"
                onClick={() => setShowPassword((v) => !v)}
                tabIndex={-1}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="login-error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </p>
          )}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Ingresando…' : (<><LogIn size={18} /> <span>Iniciar Sesión</span></>)}
          </button>
        </form>

        <p className="login-footer">© 2026 EcoCusco Operaciones · UNSAAC</p>
      </div>
    </div>
  );
};

export default LoginForm;
