import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function GuidesPage() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGuides = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/guides');
        const data = await res.json();
        setGuides(data);
      } catch (error) {
        console.error("Error al cargar guías:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGuides();
  }, []);

  return (
    <main className="guides-main">
      <section className="guides-hero dbd-hero">
        <h1>Guías de Dead By Daylight</h1>
        <p>Aprende estrategias, builds y consejos para sobrevivir o cazar</p>
      </section>

      <div className="guides-main-container">
        <section className="guides-section">
          <h2 className="section-header">Guías Destacadas</h2>
          <div className="section-content">
            {loading && <p>Cargando guías...</p>}
            
            {guides.map(guide => (
              <div className="guide-card dbd-card" key={guide.id}>
                <Link to={`/guides/${guide.id}`}>
                  <h3>{guide.title}</h3>
                  <p className="guide-meta">Por: {guide.author} • {guide.date}</p>
                  <p className="guide-category">Categoría: {guide.category}</p>
                  <p>{guide.content.substring(0, 150)}...</p>
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="guides-section">
          <h2 className="section-header">Guías por Categoría</h2>
          <div className="categories-grid">
            <div className="category-card killer-guides">
              <h3>🎭 Guías de Asesinos</h3>
              <p>Aprende a dominar cada asesino</p>
            </div>
            <div className="category-card survivor-guides">
              <h3>🏃 Guías de Supervivientes</h3>
              <p>Técnicas de supervivencia y perks</p>
            </div>
            <div className="category-card map-guides">
              <h3>🗺️ Guías de Mapas</h3>
              <p>Conoce cada rincón de los reinos</p>
            </div>
            <div className="category-card perk-guides">
              <h3>⚡ Guías de Perks</h3>
              <p>Combina perks para builds efectivas</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default GuidesPage;