import React, { useState } from 'react';
import './RecuperarPassword.css';
const RecuperarPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email) {
      setError('Por favor, ingresa tu correo electrónico.');
      return;
    }

    console.log(`Solicitando recuperación para: ${email}`);
    
    setSuccess('Si el correo está registrado, recibirás un enlace para recuperar tu contraseña.');
    setEmail('');
  };

  return (
    <div className="recuperar-container">
      <div className="recuperar-box">
        <h2>¿Olvidaste tu Contraseña?</h2>
        <p>No te preocupes. Ingresa tu email y te enviaremos un enlace para recuperarla.</p>

        {success && <p className="success-message">{success}</p>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              disabled={!!success} 
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="recuperar-button" disabled={!!success}>
            Enviar enlace
          </button>
        </form>

        <div className="recuperar-footer">
          <a href="#/login">Volver a Inicia sesión</a>
        </div>
      </div>
    </div>
  );
};

export default RecuperarPassword;