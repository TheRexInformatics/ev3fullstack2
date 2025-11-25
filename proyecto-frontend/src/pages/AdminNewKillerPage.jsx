import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminNewKillerPage() {
  const navigate = useNavigate();

  const [killerData, setKillerData] = useState({
    name: '',
    power: '',
    speed: 4.6,
    terrorRadius: 32,
    height: 'Alto',
    difficulty: 'Moderate',
    realm: 'The Entity\'s Realm',
    description: '',
    image: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/killers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify(killerData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al crear el asesino');

      alert('¡Asesino creado con éxito!');
      navigate('/admin/asesinos');

    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleChange = (e) => {
    setKillerData({
      ...killerData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div>
      <h1>Crear Nuevo Asesino</h1>

      <form className="admin-form dbd-form" onSubmit={handleSubmit}>
        <label htmlFor="name">Nombre del Asesino:</label>
        <input 
          type="text" 
          id="name"
          name="name"
          value={killerData.name} 
          onChange={handleChange}
          required 
        />

        <label htmlFor="power">Poder Principal:</label>
        <input 
          type="text" 
          id="power"
          name="power"
          value={killerData.power} 
          onChange={handleChange}
          required 
        />

        <label htmlFor="speed">Velocidad (m/s):</label>
        <input 
          type="number" 
          id="speed"
          name="speed"
          step="0.1"
          min="4.4"
          max="4.8"
          value={killerData.speed} 
          onChange={handleChange}
          required 
        />

        <label htmlFor="terrorRadius">Radio de Terror (m):</label>
        <input 
          type="number" 
          id="terrorRadius"
          name="terrorRadius"
          value={killerData.terrorRadius} 
          onChange={handleChange}
          required 
        />

        <label htmlFor="difficulty">Dificultad:</label>
        <select 
          id="difficulty"
          name="difficulty"
          value={killerData.difficulty} 
          onChange={handleChange}
          required
        >
          <option value="Easy">Fácil</option>
          <option value="Moderate">Moderado</option>
          <option value="Hard">Difícil</option>
        </select>

        <label htmlFor="realm">Reino:</label>
        <input 
          type="text" 
          id="realm"
          name="realm"
          value={killerData.realm} 
          onChange={handleChange}
        />

        <label htmlFor="image">URL de la Imagen:</label>
        <input 
          type="text" 
          id="image"
          name="image"
          value={killerData.image} 
          onChange={handleChange}
        />

        <label htmlFor="description">Descripción:</label>
        <textarea 
          id="description"
          name="description"
          value={killerData.description} 
          onChange={handleChange}
        />

        <button type="submit" className="admin-btn dbd-btn">
          🎭 Crear Asesino
        </button>
      </form>
    </div>
  );
}

export default AdminNewKillerPage;