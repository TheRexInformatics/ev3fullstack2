import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';

function Header() {
  const location = useLocation(); 
  const navigate = useNavigate(); 
  const { activeMatches, fetchActiveMatches, clearActiveMatches } = useGame();

  useEffect(() => {
    const publicPaths = ['/', '/login', '/register'];
    if (!publicPaths.includes(location.pathname)) {
      fetchActiveMatches();
    }
  }, [location, fetchActiveMatches]);

  const isAdmin = localStorage.getItem('isAdmin') === 'true';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('isAdmin');
    clearActiveMatches();
    navigate('/'); 
  };

  return (
    <header className="killers-header">
      <Link to="/home" className="logo">
        <h1>DEAD BY DAYLIGHT - KILLERS</h1>
      </Link>
      
      <nav>
        <ul>
          <li><Link to="/home">Inicio</Link></li>
          <li><Link to="/killers">Asesinos</Link></li>
          <li><Link to="/matches">Partidas</Link></li>

          {location.pathname.startsWith('/killers') && (
            <li>
              <Link to="/matches">
                Partidas Activas <span className="matches-badge">{activeMatches}</span>
              </Link>
            </li>
          )}

          {isAdmin && (
            <li>
              <Link to="/admin" className="admin-link">
                🎮 Panel Admin
              </Link>
            </li>
          )}

          <li>
            <button onClick={handleLogout} className="logout-btn">
              Salir del Campo
            </button>
          </li>
        </ul>
      </nav>
    </header>
  );
}

export default Header;