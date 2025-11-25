import React from 'react';
import { Link } from 'react-router-dom';

function KillerCard({ killer }) {
  // Estadísticas en lugar de precio
  const statsText = `Velocidad: ${killer.speed}m/s | Terror: ${killer.terrorRadius}m`;

  // URL de detalle del asesino
  const detalleUrl = `/killers/${killer._id || killer.id}`;

  return (
    <div className="killer-card">
      <div 
        className="killer-imagen" 
        style={{ backgroundImage: `url(${killer.image || killer.imagen})` }}
      ></div>

      <h3>{killer.name}</h3>
      
      <p className="killer-realm">Reino: {killer.realm}</p>
      <p className="killer-power">Poder: {killer.power}</p>
      
      <p className="killer-stats">{statsText}</p>
      
      {/* MEJORA: Badge de dificultad visual */}
      <p className="killer-difficulty">
        Dificultad: 
        <span className={`difficulty-badge ${killer.difficulty?.toLowerCase()}`}>
          {killer.difficulty}
        </span>
      </p>

      <Link to={detalleUrl} className="btn-detalle">
        Ver detalle
      </Link>
    </div>
  );
}

export default KillerCard;