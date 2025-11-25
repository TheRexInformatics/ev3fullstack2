import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function LoginPage() {
  const navigate = useNavigate();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regNombre, setRegNombre] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al iniciar sesión');
      }

      alert('¡Bienvenido al Campo, Cazador!');
      localStorage.setItem('token', data.token); 
      localStorage.setItem('isAdmin', data.isAdmin);
      
      if (data.isAdmin) {
        navigate('/admin');
      } else {
        navigate('/home');
      }

    } catch (error) {
      alert(error.message);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (regPassword !== regConfirmPassword) {
      alert('Las contraseñas no coinciden.');
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: regNombre,
          email: regEmail,
          password: regPassword
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al registrar');
      }

      alert('¡Cazador registrado con éxito! La Entidad te observa...');
      
      // Limpiar formulario
      setRegNombre('');
      setRegEmail('');
      setRegPassword('');
      setRegConfirmPassword('');

    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <>
      <header className="login-header">
        <div className="logo">
          <h1>DEAD BY DAYLIGHT - CAZADORES</h1>
        </div>
        
        <form className="loginNav" onSubmit={handleLogin}>
          <div className="correo">
            <p>Correo del Cazador</p>
            <input 
              type="email" 
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required 
              className="login-input"
            />
          </div>
          <div className="contrasena">
            <p>Contraseña Secreta</p>
            <input 
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
              className="login-input"
            />
          </div>
          <div>
            <button type="submit" className="BtnIngresar">Entrar al Campo</button>
          </div>
        </form>
      </header>

      <main className="login-main">
        <section className="hero login-hero">
          <div className="banner login-banner">
            <div className="banner-content">
              <h3>LA ENTIDAD TE OBSERVA</h3>
              <p>Donde cada cacería define tu legado...</p>
              <div className="banner-features">
                <div className="feature">🎭 Domina 30+ Asesinos</div>
                <div className="feature">⚡ Gestiona tus Partidas</div>
                <div className="feature">🏆 Conviértete en Leyenda</div>
              </div>
            </div>
          </div>

          <div className="register-container dbd-register">
            <form id="registerForm" autoComplete="off" onSubmit={handleRegister}>
              <h2>Unirse a la Cacería</h2>
              
              <div className="form-group">
                <label htmlFor="nombre">Nombre del Cazador</label>
                <input 
                  type="text" 
                  id="nombre" 
                  name="nombre" 
                  value={regNombre} 
                  onChange={(e) => setRegNombre(e.target.value)} 
                  required 
                  className="dbd-input"
                  placeholder="Ej: The Trapper"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="email">Correo de la Entidad</label>
                <input 
                  type="email" 
                  id="email" 
                  name="email" 
                  value={regEmail} 
                  onChange={(e) => setRegEmail(e.target.value)} 
                  required 
                  className="dbd-input"
                  placeholder="cazador@entidad.com"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="password">Runa de Acceso</label>
                <input 
                  type="password" 
                  id="password" 
                  name="password" 
                  value={regPassword} 
                  onChange={(e) => setRegPassword(e.target.value)} 
                  required 
                  minLength="6" 
                  className="dbd-input"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirmar Runa</label>
                <input 
                  type="password" 
                  id="confirmPassword" 
                  name="confirmPassword" 
                  value={regConfirmPassword} 
                  onChange={(e) => setRegConfirmPassword(e.target.value)} 
                  required 
                  minLength="6" 
                  className="dbd-input"
                />
              </div>
              
              <button type="submit" className="btn-dbd btn-register">
                🎭 Registrarse como Cazador
              </button>
              
              <div className="login-terms">
                <p>Al registrarte, aceptas servir a la Entidad por la eternidad</p>
              </div>
            </form>
          </div>
        </section>
      </main>

      <footer className="footer login-footer">
        <div className="footer-content">
          <p>&copy; 2025 Dead By Daylight - Cazadores. La Entidad observa cada movimiento...</p>
          <div className="footer-links">
            <a href="#">Tratado de la Entidad</a>
            <a href="#">Ritos Secretos</a>
            <a href="#">Contactar al Observador</a>
          </div>
        </div>
      </footer>
    </>
  );
}

export default LoginPage;