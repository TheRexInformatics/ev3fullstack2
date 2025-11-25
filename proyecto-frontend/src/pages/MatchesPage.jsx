import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import Header from '../components/Header';
import Footer from '../components/Footer';

function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const { killers, selectKiller, startMatch } = useGame();

  // Datos para nueva partida
  const [matchData, setMatchData] = useState({
    killerId: '',
    map: 'Autohaven Wreckers',
    result: 'pending',
    duration: 0,
    points: 0
  });

  // Cargar partidas del usuario
  const fetchMatches = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Debes iniciar sesión para ver tus partidas.');
      navigate('/login');
      return;
    }
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/matches', {
        headers: { 'x-auth-token': token }
      });
      if (!res.ok) throw new Error('Error al cargar partidas');
      const data = await res.json();
      setMatches(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // Cargar partidas al iniciar
  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  // Eliminar partida
  const handleDeleteMatch = async (matchId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta partida?')) return;
    
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:5000/api/matches/${matchId}`, {
        method: 'DELETE',
        headers: { 'x-auth-token': token }
      });
      if (!res.ok) throw new Error('Error al eliminar partida');
      fetchMatches(); // Recargar
    } catch (error) {
      alert(error.message);
    }
  };

  // Iniciar nueva partida
  const handleStartMatch = async (e) => {
    e.preventDefault();

    if (!matchData.killerId) {
      alert('Por favor, selecciona un asesino para la partida.');
      return;
    }

    try {
      const success = await startMatch(matchData);
      if (success) {
        // Limpiar formulario y recargar
        setMatchData({
          killerId: '',
          map: 'Autohaven Wreckers',
          result: 'pending',
          duration: 0,
          points: 0
        });
        fetchMatches();
      }
    } catch (error) {
      alert(`Error al iniciar partida: ${error.message}`);
    }
  };

  // Finalizar partida
  const handleFinishMatch = async (matchId, result) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:5000/api/matches/${matchId}/finish`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({ result })
      });
      
      if (!res.ok) throw new Error('Error al finalizar partida');
      fetchMatches(); // Recargar lista
    } catch (error) {
      alert(error.message);
    }
  };

  if (loading) {
    return (
      <div className="App">
        <Header />
        <main className="matches-outer">
          <p style={{ color: 'white', textAlign: 'center' }}>Cargando partidas...</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="App">
      <Header />
      
      <main className="matches-outer">
        <div className="matches-super-container">
          <h1>Gestión de Partidas - Modo Asesino</h1>
          
          <div className="matches-main">
            <div className="matches-table-container">
              <h2>Tus Partidas</h2>
              
              {matches.length === 0 ? (
                <div className="no-matches">
                  <p>No tienes partidas registradas.</p>
                  <p>¡Inicia tu primera cacería!</p>
                </div>
              ) : (
                <table className="matches-table">
                  <thead>
                    <tr>
                      <th>Asesino</th>
                      <th>Mapa</th>
                      <th>Resultado</th>
                      <th>Sacrificios</th>
                      <th>Duración</th>
                      <th>Fecha</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matches.map((match) => (
                      <tr key={match._id} className={match.result}>
                        <td>
                          <div className="killer-match-info">
                            {match.killer?.image && (
                              <img 
                                src={match.killer.image} 
                                alt={match.killer.name}
                                className="killer-match-thumb"
                              />
                            )}
                            <span>{match.killer?.name || 'N/A'}</span>
                          </div>
                        </td>
                        <td>{match.map}</td>
                        <td>
                          <span className={`match-result ${match.result}`}>
                            {match.result === 'win' ? 'VICTORIA' : 
                             match.result === 'loss' ? 'DERROTA' : 'EN CURSO'}
                          </span>
                        </td>
                        <td>{match.points || 0}/4</td>
                        <td>{match.duration || 0} min</td>
                        <td>{new Date(match.date).toLocaleDateString()}</td>
                        <td>
                          {match.result === 'pending' ? (
                            <div className="match-actions">
                              <button 
                                className="btn-win"
                                onClick={() => handleFinishMatch(match._id, 'win')}
                              >
                                🏆 Victoria
                              </button>
                              <button 
                                className="btn-loss"
                                onClick={() => handleFinishMatch(match._id, 'loss')}
                              >
                                💀 Derrota
                              </button>
                            </div>
                          ) : (
                            <button 
                              className="btn-delete"
                              onClick={() => handleDeleteMatch(match._id)}
                            >
                              Eliminar
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            
            <aside className="matches-summary">
              <h3>🎯 Iniciar Nueva Cacería</h3>
              
              <form className="match-form" onSubmit={handleStartMatch}>
                <div className="form-group">
                  <label htmlFor="killerId">Seleccionar Asesino:</label>
                  <select 
                    id="killerId"
                    value={matchData.killerId}
                    onChange={(e) => setMatchData({...matchData, killerId: e.target.value})}
                    required
                    className="dbd-select"
                  >
                    <option value="">-- Elige tu asesino --</option>
                    {killers.map(killer => (
                      <option key={killer._id} value={killer._id}>
                        {killer.name} - {killer.power}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="map">Reino de la Entidad:</label>
                  <select 
                    id="map"
                    value={matchData.map}
                    onChange={(e) => setMatchData({...matchData, map: e.target.value})}
                    className="dbd-select"
                  >
                    <option value="Autohaven Wreckers">Autohaven Wreckers</option>
                    <option value="MacMillan Estate">MacMillan Estate</option>
                    <option value="Coldwind Farm">Coldwind Farm</option>
                    <option value="Haddonfield">Haddonfield</option>
                    <option value="The Underground Complex">The Underground Complex</option>
                    <option value="Yamaoka Estate">Yamaoka Estate</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="duration">Duración estimada (minutos):</label>
                  <input 
                    type="number" 
                    id="duration"
                    value={matchData.duration}
                    onChange={(e) => setMatchData({...matchData, duration: parseInt(e.target.value)})}
                    min="5"
                    max="60"
                    className="dbd-input"
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn-dbd btn-start-match"
                  disabled={!matchData.killerId}
                >
                  🎭 Iniciar Cacería
                </button>
              </form>

              <div className="matches-stats">
                <h4>📊 Estadísticas de Cacería</h4>
                <div className="stat-item">
                  <span>Total Partidas:</span>
                  <strong>{matches.length}</strong>
                </div>
                <div className="stat-item">
                  <span>Victorias:</span>
                  <strong className="stat-win">{matches.filter(m => m.result === 'win').length}</strong>
                </div>
                <div className="stat-item">
                  <span>Derrotas:</span>
                  <strong className="stat-loss">{matches.filter(m => m.result === 'loss').length}</strong>
                </div>
                <div className="stat-item">
                  <span>En curso:</span>
                  <strong className="stat-pending">{matches.filter(m => m.result === 'pending').length}</strong>
                </div>
                <div className="stat-item">
                  <span>Eficiencia:</span>
                  <strong className="stat-efficiency">
                    {matches.length > 0 ? 
                      Math.round((matches.filter(m => m.result === 'win').length / matches.length) * 100) : 0
                    }%
                  </strong>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default MatchesPage;