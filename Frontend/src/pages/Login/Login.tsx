import React, { useState } from "react";
import "./Login.css";
import { loginRequest } from "../../api/auth.ts";

type UserRole = "estudiante" | "admin";

const Login: React.FC = () => {
  const [role, setRole] = useState<UserRole>("estudiante");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Por favor, completa todos los campos.");
      return;
    }

    try {
      setLoading(true);
      const res = await loginRequest(email, password);

      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      window.location.href = "/";
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message || "Error al iniciar sesión");
      } else {
        setError("Error desconocido");
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>BOOKSHARE</h2>
        <p>Inicia sesión para continuar</p>

        <div className="role-selector">
          <button
            className={`role-btn ${role === "estudiante" ? "active" : ""}`}
            onClick={() => setRole("estudiante")}
          >
            Estudiante
          </button>
          <button
            className={`role-btn ${role === "admin" ? "active" : ""}`}
            onClick={() => setRole("admin")}
          >
            Admin
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
            />
          </div>
          <div className="input-group">
            <label>Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? "Ingresando..." : "Ingresar"}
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
