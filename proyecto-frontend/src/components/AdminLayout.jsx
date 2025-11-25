  import React from 'react';
  import { Outlet, Link, useLocation } from 'react-router-dom';

  function AdminLayout() {
    const location = useLocation();

    return (
      <main className="admin-main dbd-admin killers-admin">
        <aside className="sidebar dbd-sidebar">
          <h2>🎮 Panel de Asesinos</h2>
          <ul>
            <li>
              <Link 
                to="/admin" 
                className={location.pathname === '/admin' ? 'active' : ''}
              >
                📊 Dashboard
              </Link>
            </li>
            <li>
              <Link 
                to="/admin/killers" 
                className={location.pathname.includes('/admin/killers') ? 'active' : ''}
              >
                🎭 Gestionar Asesinos
              </Link>
            </li>
            <li>
              <Link 
                to="/admin/killers/nuevo" 
                className={location.pathname.includes('/admin/killers/nuevo') ? 'active' : ''}
              >
                ➕ Nuevo Asesino
              </Link>
            </li>
            <li>
              <Link 
                to="/admin/users" 
                className={location.pathname.includes('/admin/users') ? 'active' : ''}
              >
                👥 Usuarios
              </Link>
            </li>
            <li>
              <Link to="/home" className="back-to-site">
                ← Volver al Campo
              </Link>
            </li>
          </ul>
        </aside>

        <section className="admin-content dbd-admin-content">
          <Outlet />
        </section>
      </main>
    );
  }

  export default AdminLayout;