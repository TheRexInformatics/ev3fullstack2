import React from 'react';
import { Link } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import Header from '../components/Header';
import Footer from '../components/Footer';

function HomePage() {
  const { killers, loading } = useGame();

  const featuredKillers = killers.slice(0, 3); // Primeros 3 killers destacados

  return (
    <div className="App killers-home">
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="hero killers-hero">
          <div className="hero-content">
            <h1>EL REINO DE LOS ASESINOS</h1>
            <p>Domina el arte del terror y conviértete en el cazador definitivo</p>
            <div className="hero-buttons">
              <Link to="/killers" className="btn-hero">Explorar Asesinos</Link>
              <Link to="/matches" className="btn-hero btn-secondary">Gestionar Partidas</Link>
            </div>
          </div>
        </section>

        {/* Featured Killers */}
        <section className="featured-killers">
          <h2>Asesinos Destacados</h2>
          <div className="featured-grid">
            {loading ? (
              <p>Cargando asesinos...</p>
            ) : (
              featuredKillers.map(killer => (
                <div key={killer._id} className="featured-killer">
                  <div 
                    className="killer-featured-image"
                    style={{ backgroundImage: `url(${killer.image})` }}
                  ></div>
                  <h3>{killer.name}</h3>
                  <p>{killer.power}</p>
                  <Link to={`/killers/${killer._id}`} className="btn-featured">
                    Ver Detalles
                  </Link>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Stats Section */}
        <section className="home-stats">
          <div className="stats-container">
            <div className="stat-item">
              <h3>🎭</h3>
              <p className="stat-number">{killers.length}</p>
              <p className="stat-label">Asesinos Disponibles</p>
            </div>
            <div className="stat-item">
              <h3>⚡</h3>
              <p className="stat-number">∞</p>
              <p className="stat-label">Combinaiciones de Perks</p>
            </div>
            <div className="stat-item">
              <h3>🏆</h3>
              <p className="stat-number">100%</p>
              <p className="stat-label">Tasa de Terror</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default HomePage;