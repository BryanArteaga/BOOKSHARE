import React, { useEffect, useState } from "react";
import "./Login.css";
import { loginRequest } from "../../api/auth.ts";

type UserRole = "estudiante" | "admin";

const Login: React.FC = () => {
  const [role, setRole] = useState<UserRole>("estudiante");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.body.classList.add("login-page");
    return () => document.body.classList.remove("login-page");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !password) {
      setError("Por favor, completa todos los campos.");
      setLoading(false);
      return;
    }

    try {
      const res = await loginRequest(email, password);
      if (!res.token || !res.user) {
        setError(
          "Tu cuenta aún no está verificada. Revisa tu correo electrónico."
        );
        setLoading(false);
        return;
      }

      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      window.location.href = "/home";
    } catch (err: unknown) {
      if (err instanceof Error) {
        const msg = err.message.toLowerCase();
        if (
          msg.includes("email not confirmed") ||
          msg.includes("confirmation") ||
          msg.includes("verificado")
        ) {
          setError(
            "Tu cuenta aún no está verificada. Revisa tu correo electrónico."
          );
        } else {
          setError(err.message || "Error al iniciar sesión.");
        }
      } else {
        setError("Error al iniciar sesión.");
      }
    } finally {
      setLoading(false);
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
            type="button"
          >
            Estudiante
          </button>
          <button
            className={`role-btn ${role === "admin" ? "active" : ""}`}
            onClick={() => setRole("admin")}
            type="button"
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
          <a href="/registro">¿No tienes cuenta? Regístrate</a>
          <a href="/recuperar-password">¿Olvidaste tu contraseña?</a>
        </div>
      </div>
    </div>
  );
};

export default Login;
