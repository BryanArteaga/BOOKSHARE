import React, { useState } from 'react';
import './EstablecerNuevaPassword.css';

const EstablecerNuevaPassword: React.FC = () => {
  // Estados para las contraseñas, error y éxito
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Manejador del formulario
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validaciones de frontend
    if (!password || !confirmPassword) {
      setError('Por favor, completa todos los campos.');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    // Simulación de éxito (sin backend)
    // Aquí se enviaría el token (de la URL) y la nueva contraseña al backend
    console.log(`Nueva contraseña establecida: ${password}`);
    
    setSuccess('¡Tu contraseña ha sido actualizada con éxito!');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="establecer-container">
      <div className="establecer-box">
        <h2>Establecer Nueva Contraseña</h2>
        
        {!success && (
          <p>Ingresa tu nueva contraseña segura. Asegúrate de que coincidan.</p>
        )}

        {success && <p className="success-message">{success}</p>}

        {!success && (
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="password">Nueva Contraseña</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="•••••••• (mín. 6 caracteres)"
              />
            </div>
            <div className="input-group">
              <label htmlFor="confirmPassword">Confirmar Nueva Contraseña</label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {error && <p className="error-message">{error}</p>}

            <button type="submit" className="establecer-button">
              Actualizar Contraseña
            </button>
          </form>
        )}

        <div className="establecer-footer">
          {success && (
             <a href="#/login">Ir a Inicia sesión</a>
          )}
        </div>
      </div>
    </div>
  );
};

export default EstablecerNuevaPassword;