import React, { useEffect, useMemo, useState } from 'react';
import LoginForm from './components/LoginForm';
import AdminPanel from './components/AdminPanel';
import { setUnauthorizedHandler } from './api/client';
import './styles.css';

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => readStoredUser());
  const [sessionMessage, setSessionMessage] = useState('');

  const isAuthenticated = useMemo(() => Boolean(token), [token]);

  useEffect(() => {
    setUnauthorizedHandler((data) => {
      setToken(null);
      setUser(null);
      if (data?.code === 'TOKEN_EXPIRED') {
        setSessionMessage('Tu sesión expiró. Vuelve a iniciar sesión.');
      }
    });
  }, []);

  const handleLoginSuccess = (jwt, userData) => {
    localStorage.setItem('token', jwt);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
    setSessionMessage('');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  if (!isAuthenticated) {
    return (
      <>
        {sessionMessage && (
          <div className="session-banner">{sessionMessage}</div>
        )}
        <LoginForm onLoginSuccess={handleLoginSuccess} />
      </>
    );
  }

  return <AdminPanel user={user} onLogout={handleLogout} />;
}

export default App;
