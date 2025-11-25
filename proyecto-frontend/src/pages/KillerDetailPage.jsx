import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';

function KillerDetailPage() {
  let { id } = useParams();
  
  const { selectKiller } = useGame();

  const [killer, setKiller] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchKiller = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/killers/${id}`);
        if (!res.ok) throw new Error('Asesino no encontrado');
        const data = await res.json();
        setKiller(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchKiller();
  }, [id]);

  if (loading) return <main><p style={{ color: 'white', textAlign: 'center' }}>Cargando asesino...</p></main>;
  if (error) return <main><p style={{ color: 'red', textAlign: 'center' }}>Error: {error}</p></main>;
  if (!killer) return <main><p style={{ color: 'white', textAlign: 'center' }}>No se encontró el asesino.</p></main>;

  return (
    <main className="killer-detalle">
      <div className="detalle-container">
        <div className="imagen-killer">
          <img src={killer.image || '/images/default-killer.jpg'} alt={killer.name} 
               style={{ width: '100%', maxWidth: '500px', borderRadius: '10px' }} />
        </div>
        
        <div className="info-killer">
          <h1>{killer.name}</h1>
          <p className="realm"><strong>Reino:</strong> {killer.realm}</p>
          <p className="power"><strong>Poder:</strong> {killer.power}</p>
          
          <div className="killer-stats">
            <div className="stat">
              <span>🚀 Velocidad:</span>
              <span>{killer.speed} m/s</span>
            </div>
            <div className="stat">
              <span>👻 Radio de Terror:</span>
              <span>{killer.terrorRadius} m</span>
            </div>
            <div className="stat">
              <span>📏 Altura:</span>
              <span>{killer.height}</span>
            </div>
            <div className="stat">
              <span>⚡ Dificultad:</span>
              <span className={`difficulty ${killer.difficulty.toLowerCase()}`}>
                {killer.difficulty}
              </span>
            </div>
          </div>
          
          <p className="descripcion">
            {killer.description || "Un temible asesino del campo."}
          </p>
          
          <div className="acciones-killer">
            <button 
              className="btn-seleccionar"
              onClick={() => selectKiller(killer._id)}
              style={{
                padding: '10px 20px',
                backgroundColor: '#8B0000',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              🎯 Seleccionar para Partida
            </button>
          </div>
        </div>
      </div>

      <Link to="/killers" className="btn-volver"
            style={{ display: 'inline-block', marginTop: '20px', color: '#8B0000' }}>
        &larr; Volver a todos los asesinos
      </Link>
    </main>
  );
}

export default KillerDetailPage;