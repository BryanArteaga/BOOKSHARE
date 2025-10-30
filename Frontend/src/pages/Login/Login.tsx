import React, { useState } from 'react';
import './Login.css';

// Definimos los roles de usuario
type UserRole = 'estudiante' | 'admin';

const Login: React.FC = () => {
  const [role, setRole] = useState<UserRole>('estudiante');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validación simple de frontend
    if (!email || !password) {
      setError('Por favor, completa todos los campos.');
      return;
    }

    // Como es sin backend, solo mostramos en consola
    console.log(`Iniciando sesión como ${role}`);
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    
    // Aquí iría la lógica de autenticación con el backend
    // Por ahora, simulamos un éxito limpiando los campos
    if (email && password) {
        alert(`¡Login exitoso (simulado) como ${role}!`);
        setEmail('');
        setPassword('');
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>BOOKSHARE</h2>
        <p>Inicia sesión para continuar</p>

        {/* Selector de Rol */}
        <div className="role-selector">
          <button
            className={`role-btn ${role === 'estudiante' ? 'active' : ''}`}
            onClick={() => setRole('estudiante')}
          >
            Estudiante
          </button>
          <button
            className={`role-btn ${role === 'admin' ? 'active' : ''}`}
            onClick={() => setRole('admin')}
          >
            Admin
          </button>
        </div>

        {/* Formulario de Login */}
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {/* Mensaje de Error */}
          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="login-button">
            Ingresar
          </button>
        </form>

        <div className="login-footer">
          <a href="#/registro">¿No tienes cuenta? Regístrate</a>
          <a href="#/olvide-password">¿Olvidaste tu contraseña?</a>
        </div>
      </div>
    </div>
  );
};

export default Login;