import React, { useState } from 'react';
import {
  Leaf,
  LayoutDashboard,
  Users,
  MapPin,
  Route,
  Truck,
  ClipboardList,
  FileBarChart,
  LogOut,
} from 'lucide-react';
import DashboardPage from '../pages/DashboardPage';
import UsuariosPage from '../pages/UsuariosPage';
import ZonasPage from '../pages/ZonasPage';
import RutasPage from '../pages/RutasPage';
import CompactadoresPage from '../pages/CompactadoresPage';
import AsignacionesPage from '../pages/AsignacionesPage';

const NAV_ITEMS = [
  { key: 'dashboard',     label: 'Dashboard',         icon: LayoutDashboard },
  { key: 'usuarios',      label: 'Usuarios',          icon: Users },
  { key: 'zonas',         label: 'Zonas',             icon: MapPin },
  { key: 'rutas',         label: 'Gestión de Rutas',  icon: Route },
  { key: 'compactadores', label: 'Compactadores',     icon: Truck },
  { key: 'asignaciones',  label: 'Asignaciones',      icon: ClipboardList },
  { key: 'reportes',      label: 'Reportes',          icon: FileBarChart,  disabled: true, note: 'S7' },
];

const initialsOf = (user) => {
  if (!user) return 'A';
  const source = user.nombres || user.usuario || 'A';
  const parts = source.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const AdminPanel = ({ user, onLogout }) => {
  const [activePage, setActivePage] = useState('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'usuarios':       return <UsuariosPage currentUser={user} />;
      case 'zonas':          return <ZonasPage />;
      case 'rutas':          return <RutasPage />;
      case 'compactadores':  return <CompactadoresPage />;
      case 'asignaciones':   return <AsignacionesPage />;
      case 'dashboard':
      default:               return <DashboardPage user={user} />;
    }
  };

  const displayName = user?.nombres
    ? `${user.nombres} ${user.apellidos || ''}`.trim()
    : user?.usuario || 'Administrador';

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Leaf size={22} strokeWidth={2.2} />
          </div>
          <div className="brand-text">
            <strong>EcoCusco</strong>
            <small>Admin Panel</small>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section">Operación</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                className={`sidebar-item ${isActive ? 'active' : ''}`}
                onClick={() => !item.disabled && setActivePage(item.key)}
                disabled={item.disabled}
                title={item.disabled ? `Disponible en Sprint ${item.note?.replace('S', '')}` : ''}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.disabled && <span className="sidebar-note">{item.note}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-user">
          <div className="user-avatar">{initialsOf(user)}</div>
          <div className="user-meta">
            <strong>{displayName}</strong>
            <small>{user?.rol || 'admin'}</small>
          </div>
          <button type="button" className="logout-btn" onClick={onLogout} title="Cerrar sesión">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <main className="main-content">{renderPage()}</main>
    </div>
  );
};

export default AdminPanel;
