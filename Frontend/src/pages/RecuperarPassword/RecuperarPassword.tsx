import React, { useEffect, useState } from "react";
import "./RecuperarPassword.css";
import { forgotPasswordRequest } from "../../api/auth.ts";

const RecuperarPassword: React.FC = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    document.body.classList.add("recuperarPassw-page");
    return () => document.body.classList.remove("recuperarPassw-page");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email) {
      setError("Por favor, ingresa tu correo electrónico.");
      return;
    }

    try {
      const res = await forgotPasswordRequest(email);
      setSuccess(res.message);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Error al enviar el correo.";
      setError(message);
    }
  };

  return (
    <div className="recuperar-container">
      <div className="recuperar-box">
        <h2>¿Olvidaste tu Contraseña?</h2>
        <p>Ingresa tu email y te enviaremos un enlace para recuperarla.</p>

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
          <a href="/login">Volver al inicio de sesión</a>
        </div>
      </div>
    </div>
  );
};

export default RecuperarPassword;
