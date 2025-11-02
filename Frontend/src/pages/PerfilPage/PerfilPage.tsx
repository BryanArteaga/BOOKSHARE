import React, { useState } from 'react';
import './PerfilPage.css';

// --- DATOS DE SIMULACIÓN (Esto vendría del backend) ---
const mockUserData = {
  fullName: 'Denyer Meza',
  cedula: '1234567890', // La cédula no debe ser editable
  email: 'denyer@email.com',
};
// --- FIN DE DATOS DE SIMULACIÓN ---


const PerfilPage: React.FC = () => {
  const [fullName, setFullName] = useState(mockUserData.fullName);
  const [email, setEmail] = useState(mockUserData.email);
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Mensajes
  const [profileMessage, setProfileMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage('');
    console.log('Actualizando perfil:', { fullName, email });
    setProfileMessage('¡Perfil actualizado con éxito! (simulado)');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage('');
    
    if (newPassword.length < 6) {
      setPasswordMessage('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage('Las nuevas contraseñas no coinciden.');
      return;
    }

    console.log('Cambiando contraseña...');
    setPasswordMessage('¡Contraseña cambiada con éxito! (simulado)');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="perfil-page-container">
      <header className="perfil-header">
        <h1>Mi Perfil</h1>
        <p>Actualiza tu información personal y contraseña.</p>
      </header>

      <div className="perfil-content-scroll">
        
        <div className="perfil-grid-layout">
        
          <div className="form-card">
            <h2>Información Personal</h2>
            <form onSubmit={handleProfileSubmit}>
              <div className="form-group">
                <label htmlFor="fullName">Nombre Completo</label>
                <input
                  type="text"
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="cedula">Cédula (ID Usuario)</label>
                <input
                  type="text"
                  id="cedula"
                  value={mockUserData.cedula}
                  disabled // El ID de usuario no debe cambiar
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              
              {profileMessage && <p className="success-message">{profileMessage}</p>}
              
              <div className="form-actions">
                <button type="submit" className="save-btn">Guardar Cambios</button>
              </div>
            </form>
          </div>

          <div className="form-card">
            <h2>Cambiar Contraseña</h2>
            <form onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label htmlFor="currentPassword">Contraseña Actual</label>
                <input
                  type="password"
                  id="currentPassword"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <div className="form-group">
                <label htmlFor="newPassword">Nueva Contraseña</label>
                <input
                  type="password"
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="•••••••• (mín. 6 caracteres)"
                />
              </div>
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirmar Nueva Contraseña</label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              {passwordMessage && <p className={passwordMessage.includes('éxito') ? 'success-message' : 'error-message'}>{passwordMessage}</p>}
              
              <div className="form-actions">
                <button type="submit" className="save-btn">Actualizar Contraseña</button>
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PerfilPage;