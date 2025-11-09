import React, { useState, useEffect } from "react";
import "./EstablecerNuevaPassword.css";
import { resetPasswordRequest } from "../../api/auth.ts";

const EstablecerNuevaPassword: React.FC = () => {
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.replace("#", "?"));
    setToken(params.get("access_token"));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!password || !confirmPassword) {
      setError("Por favor, completa todos los campos.");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (!token) {
      setError("Token no válido o expirado.");
      return;
    }

    try {
      await resetPasswordRequest(token, password);
      setSuccess("¡Tu contraseña ha sido actualizada con éxito!");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Error al actualizar la contraseña.");
      }
    }
  };

  return (
    <div className="establecer-container">
      <div className="establecer-box">
        <h2>Establecer Nueva Contraseña</h2>

        {success ? (
          <>
            <p className="success-message">{success}</p>
            <a href="/login" className="establecer-link">
              Ir al inicio de sesión
            </a>
          </>
        ) : (
          <>
            <p>Ingresa tu nueva contraseña segura.</p>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Nueva Contraseña</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="input-group">
                <label>Confirmar Contraseña</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              {error && <p className="error-message">{error}</p>}
              <button type="submit" className="establecer-button">
                Actualizar Contraseña
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default EstablecerNuevaPassword;
