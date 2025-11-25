import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import KillerCard from '../components/KillerCard';

function KillersPage() {
  const { killers, loading, error, fetchKillers } = useGame();
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [realmFilter, setRealmFilter] = useState('all');

  // Cargar asesinos al montar el componente
  useEffect(() => {
    if (killers.length === 0) {
      fetchKillers();
    }
  }, [fetchKillers, killers.length]);

  // Filtrar asesinos con más opciones
  const filteredKillers = killers.filter(killer => {
    const matchesSearch = killer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         killer.power.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (killer.perks && killer.perks.some(perk => 
                           perk.name.toLowerCase().includes(searchTerm.toLowerCase())
                         ));
    
    const matchesDifficulty = difficultyFilter === 'all' || killer.difficulty === difficultyFilter;
    const matchesRealm = realmFilter === 'all' || killer.realm === realmFilter;
    
    return matchesSearch && matchesDifficulty && matchesRealm;
  });

  // Obtener valores únicos para filtros
  const uniqueRealms = [...new Set(killers.map(killer => killer.realm).filter(Boolean))];
  const uniqueDifficulties = [...new Set(killers.map(killer => killer.difficulty).filter(Boolean))];

  return (
    <div className="App killers-page">
      <Header />
      
      <main className="main-content">
        {/* Hero Section con tema DbD */}
        <section className="page-hero dbd-hero">
          <div className="hero-content">
            <h1 className="hero-title">ASESINOS</h1>
            <p className="hero-subtitle">Elige tu instrumento de terror</p>
            <div className="hero-stats">
              <span className="stat-badge">{killers.length} Asesinos</span>
              <span className="stat-badge">{filteredKillers.length} Filtrados</span>
            </div>
          </div>
        </section>

        {/* Panel de Filtros Mejorado */}
        <section className="filters-section">
          <div className="filters-container">
            {/* Búsqueda */}
            <div className="filter-group">
              <label htmlFor="search-killers" className="filter-label">Buscar</label>
              <input
                id="search-killers"
                type="text"
                placeholder="Nombre, poder o perk..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input dbd-input"
              />
            </div>

            {/* Filtro por Dificultad */}
            <div className="filter-group">
              <label htmlFor="difficulty-filter" className="filter-label">Dificultad</label>
              <select 
                id="difficulty-filter"
                value={difficultyFilter} 
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="filter-select dbd-select"
              >
                <option value="all">Todas las dificultades</option>
                {uniqueDifficulties.map(diff => (
                  <option key={diff} value={diff}>{diff}</option>
                ))}
              </select>
            </div>

            {/* Filtro por Reino */}
            <div className="filter-group">
              <label htmlFor="realm-filter" className="filter-label">Reino</label>
              <select 
                id="realm-filter"
                value={realmFilter} 
                onChange={(e) => setRealmFilter(e.target.value)}
                className="filter-select dbd-select"
              >
                <option value="all">Todos los reinos</option>
                {uniqueRealms.map(realm => (
                  <option key={realm} value={realm}>{realm}</option>
                ))}
              </select>
            </div>

            {/* Botón reset */}
            <button 
              onClick={() => {
                setSearchTerm('');
                setDifficultyFilter('all');
                setRealmFilter('all');
              }}
              className="btn-dbd btn-reset"
            >
              Limpiar Filtros
            </button>
          </div>
        </section>

        {/* Estados de carga y error */}
        {loading && (
          <div className="loading-state">
            <div className="dbd-spinner"></div>
            <p>Cargando asesinos...</p>
          </div>
        )}

        {error && (
          <div className="error-state">
            <p className="error-message">❌ {error}</p>
            <button onClick={fetchKillers} className="btn-dbd">Reintentar</button>
          </div>
        )}

        {/* Grid de asesinos */}
        {!loading && !error && (
          <section className="content-grid">
            <div className="killers-grid dbd-grid">
              {filteredKillers.map(killer => (
                <KillerCard 
                  key={killer._id}
                  killer={killer}
                />
              ))}
            </div>

            {/* Estado vacío */}
            {filteredKillers.length === 0 && killers.length > 0 && (
              <div className="empty-state">
                <h3>No se encontraron asesinos</h3>
                <p>Intenta con otros términos de búsqueda o filtros</p>
              </div>
            )}

            {/* Estado sin datos */}
            {killers.length === 0 && !loading && (
              <div className="empty-state">
                <h3>No hay asesinos disponibles</h3>
                <p>Los asesinos se cargarán próximamente</p>
              </div>
            )}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default KillersPage;