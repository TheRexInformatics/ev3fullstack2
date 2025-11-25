import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useGame } from '../context/GameContext';

function AdminKillersPage() {
  const { killers, loading, fetchKillers } = useGame();
  const [editingKiller, setEditingKiller] = useState(null);

  const handleDelete = async (killerId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar este asesino?')) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/killers/${killerId}`, {
        method: 'DELETE',
        headers: { 'x-auth-token': token }
      });
      
      if (!res.ok) throw new Error('Error al eliminar asesino');
      
      alert('¡Asesino eliminado con éxito!');
      fetchKillers();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div>
      <h1>Gestión de Asesinos</h1>

      <Link to="/admin/killers/nuevo" className="admin-btn dbd-btn">
        🎭 Agregar Nuevo Asesino
      </Link>

      <div style={{ height: '20px' }}></div>

      <h2>Asesinos Existentes</h2>
      <div className="table-container">
        <table className="dbd-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Poder</th>
              <th>Dificultad</th>
              <th>Velocidad</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5">Cargando asesinos...</td></tr>
            ) : (
              killers.map(killer => (
                <tr key={killer._id}>
                  <td>
                    <div className="killer-info">
                      {killer.image && (
                        <img 
                          src={killer.image} 
                          alt={killer.name}
                          className="killer-thumbnail"
                        />
                      )}
                      <span>{killer.name}</span>
                    </div>
                  </td>
                  <td>{killer.power}</td>
                  <td>
                    <span className={`difficulty-badge ${killer.difficulty?.toLowerCase()}`}>
                      {killer.difficulty}
                    </span>
                  </td>
                  <td>{killer.speed} m/s</td>
                  <td>
                    <button 
                      className="acciones-btn edit-btn"
                      onClick={() => setEditingKiller(killer)}
                    >
                      Editar
                    </button>
                    <button 
                      className="acciones-btn delete-btn"
                      onClick={() => handleDelete(killer._id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editingKiller && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Editando: {editingKiller.name}</h3>
            <button onClick={() => setEditingKiller(null)}>Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminKillersPage;