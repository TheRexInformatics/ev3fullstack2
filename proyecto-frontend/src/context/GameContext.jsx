import React, { createContext, useState, useContext, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const GameContext = createContext();

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame debe ser usado dentro de GameProvider');
  }
  return context;
};

export const GameProvider = ({ children }) => {
  const [activeMatches, setActiveMatches] = useState(0);
  const [selectedKiller, setSelectedKiller] = useState(null);
  const [killers, setKillers] = useState([]);
  const [perks, setPerks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();

  const fetchKillers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/killers');
      if (!res.ok) throw new Error(`Error ${res.status}`);
      
      const data = await res.json();
      setKillers(data);
      setError(null);
    } catch (error) {
      console.error("Error cargando asesinos:", error);
      setError("Error cargando asesinos");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPerks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/perks');
      if (!res.ok) throw new Error(`Error ${res.status}`);
      
      const data = await res.json();
      setPerks(data);
      setError(null);
    } catch (error) {
      console.error("Error cargando perks:", error);
      setError("Error cargando perks");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchActiveMatches = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch('http://localhost:5000/api/matches/active', {
        headers: {
          'x-auth-token': token
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setActiveMatches(data.count || 0);
      }
    } catch (error) {
      console.error("Error cargando partidas activas:", error);
    }
  }, []);

  const startMatch = async (matchData) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Debes iniciar sesión para iniciar partidas.');
      navigate('/login');
      return false;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/matches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify(matchData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setError(null);
      return true;
    } catch (error) {
      setError(error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const selectKiller = async (killerId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Debes iniciar sesión para seleccionar asesinos.');
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/matches/select-killer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({ killerId })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setSelectedKiller(killerId);
      setError(null);
      
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKillers();
    fetchPerks();
  }, [fetchKillers, fetchPerks]);

  const value = {
    activeMatches,
    selectedKiller,
    killers,
    perks,
    loading,
    error,
    fetchKillers,
    fetchPerks,
    fetchActiveMatches,
    selectKiller,
    startMatch,
    clearActiveMatches: () => {
      setActiveMatches(0);
      setSelectedKiller(null);
      setError(null);
    },
    clearError: () => setError(null)
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
};