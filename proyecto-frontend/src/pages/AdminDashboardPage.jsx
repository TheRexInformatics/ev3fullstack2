import React from 'react';
import { useGame } from '../context/GameContext';
import { Link } from 'react-router-dom';

function AdminDashboardPage() {
  const { killers, loading } = useGame();

  // Calcular estadísticas
  const totalKillers = killers.length;
  const easyKillers = killers.filter(k => k.difficulty === 'Easy').length;
  const moderateKillers = killers.filter(k => k.difficulty === 'Moderate').length;
  const hardKillers = killers.filter(k => k.difficulty === 'Hard').length;
  
  const recentKillers = killers.slice(-5).reverse(); // Últimos 5 killers

  return (
    <div className="admin-dbd-dashboard">
      <div className="dashboard-header">
        <h1>🎮 Panel de Control - Cazadores</h1>
        <p>Gestiona el reino de los asesinos desde aquí</p>
      </div>
      
      {/* Estadísticas principales */}
      <div className="admin-stats-grid">
        <div className="stat-card total-killers">
          <div className="stat-icon">🎭</div>
          <div className="stat-info">
            <p className="stat-number">{loading ? '...' : totalKillers}</p>
            <p className="stat-label">Total Asesinos</p>
          </div>
        </div>
        
        <div className="stat-card easy-killers">
          <div className="stat-icon">🟢</div>
          <div className="stat-info">
            <p className="stat-number">{loading ? '...' : easyKillers}</p>
            <p className="stat-label">Dificultad Fácil</p>
          </div>
        </div>
        
        <div className="stat-card moderate-killers">
          <div className="stat-icon">🟡</div>
          <div className="stat-info">
            <p className="stat-number">{loading ? '...' : moderateKillers}</p>
            <p className="stat-label">Dificultad Media</p>
          </div>
        </div>
        
        <div className="stat-card hard-killers">
          <div className="stat-icon">🔴</div>
          <div className="stat-info">
            <p className="stat-number">{loading ? '...' : hardKillers}</p>
            <p className="stat-label">Dificultad Difícil</p>
          </div>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="admin-quick-actions">
        <h2>⚡ Acciones Rápidas</h2>
        <div className="action-buttons">
          <Link to="/admin/killers" className="btn-dbd action-btn">
            🎭 Gestionar Asesinos
          </Link>
          <Link to="/admin/killers/nuevo" className="btn-dbd action-btn">
            ➕ Nuevo Asesino
          </Link>
          <Link to="/admin/users" className="btn-dbd action-btn">
            👥 Gestionar Cazadores
          </Link>
          <button className="btn-dbd action-btn" onClick={() => window.location.reload()}>
            🔄 Actualizar Datos
          </button>
        </div>
      </div>

      {/* Últimos asesinos añadidos */}
      <div className="recent-killers">
        <h2>🆕 Últimos Asesinos Añadidos</h2>
        {loading ? (
          <p>Cargando asesinos...</p>
        ) : recentKillers.length > 0 ? (
          <div className="recent-grid">
            {recentKillers.map(killer => (
              <div key={killer._id} className="recent-killer-card">
                <div 
                  className="recent-killer-image"
                  style={{ backgroundImage: `url(${killer.image || '/images/default-killer.jpg'})` }}
                ></div>
                <div className="recent-killer-info">
                  <h4>{killer.name}</h4>
                  <p className="killer-power">{killer.power}</p>
                  <span className={`difficulty-badge ${killer.difficulty?.toLowerCase()}`}>
                    {killer.difficulty}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-killers">
            <p>No hay asesinos registrados aún.</p>
            <Link to="/admin/killers/nuevo" className="btn-dbd">
              ➕ Crear Primer Asesino
            </Link>
          </div>
        )}
      </div>

      {/* Estadísticas avanzadas */}
      <div className="advanced-stats">
        <h2>📊 Estadísticas Avanzadas</h2>
        <div className="stats-cards">
          <div className="stat-advanced">
            <h3>Distribución por Dificultad</h3>
            <div className="difficulty-chart">
              <div className="chart-bar easy" style={{width: `${(easyKillers/totalKillers)*100}%`}}>
                <span>Fácil: {easyKillers}</span>
              </div>
              <div className="chart-bar moderate" style={{width: `${(moderateKillers/totalKillers)*100}%`}}>
                <span>Media: {moderateKillers}</span>
              </div>
              <div className="chart-bar hard" style={{width: `${(hardKillers/totalKillers)*100}%`}}>
                <span>Difícil: {hardKillers}</span>
              </div>
            </div>
          </div>
          
          <div className="stat-advanced">
            <h3>Acciones del Sistema</h3>
            <div className="system-actions">
              <button className="btn-system" onClick={() => alert('Exportando datos...')}>
                📤 Exportar Datos
              </button>
              <button className="btn-system" onClick={() => alert('Generando backup...')}>
                💾 Backup
              </button>
              <button className="btn-system" onClick={() => alert('Limpiando cache...')}>
                🧹 Limpiar Cache
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboardPage;