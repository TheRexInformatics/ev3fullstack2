import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { GameProvider } from './context/GameContext';

// Layouts
import MainLayout from './components/MainLayout';
import AdminLayout from './components/AdminLayout';

// Pages - Solo Killers
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import KillersPage from './pages/KillersPage';
import KillerDetailPage from './pages/KillerDetailPage';
import MatchesPage from './pages/MatchesPage';

// Admin Pages - Solo Killers
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminKillersPage from './pages/AdminKillersPage';
import AdminNewKillerPage from './pages/AdminNewKillerPage';
import AdminUsersPage from './pages/AdminUsersPage';

// Componentes de protección
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

function App() {
  return (
    <GameProvider>
      <Router>
        <div className="App dbd-theme killers-only">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            
            <Route path="/" element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }>
              <Route index element={<HomePage />} />
              <Route path="home" element={<HomePage />} />
              <Route path="killers" element={<KillersPage />} />
              <Route path="killers/:id" element={<KillerDetailPage />} />
              <Route path="matches" element={<MatchesPage />} />
            </Route>

            <Route path="/admin" element={
              <ProtectedRoute>
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              </ProtectedRoute>
            }>
              <Route index element={<AdminDashboardPage />} />
              <Route path="killers" element={<AdminKillersPage />} />
              <Route path="killers/nuevo" element={<AdminNewKillerPage />} />
              <Route path="users" element={<AdminUsersPage />} />
            </Route>

            <Route path="*" element={<div className="not-found"><h1>404 - Página no encontrada</h1></div>} />
          </Routes>
        </div>
      </Router>
    </GameProvider>
  );
}

export default App;