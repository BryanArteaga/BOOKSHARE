import React, { useEffect, useState } from "react";
import "./PerfilPage.css";
import logoutIcon from "../../assets/cerrar-sesion.png";
import { getUserProfile, updateUserProfile } from "../../api/user.ts";
import PantallaDeCarga from "../../components/PantallaCarga/PantallaDeCarga.tsx";

interface Usuario {
  id_usuario?: string;
  email?: string;
  nombre?: string;
  apellido?: string;
  universidad?: string;
  carrera?: string;
}

const PerfilPage: React.FC = () => {
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileMessage, setProfileMessage] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  useEffect(() => {
    document.body.classList.add("perfil-page");
    return () => document.body.classList.remove("perfil-page");
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      globalThis.location.href = "/login";
      return;
    }
    const parsed = JSON.parse(storedUser);
    const userId = parsed?.id_usuario || parsed?.id;
    console.log("userId enviado al API:", userId);

    if (userId) {
      getUserProfile(userId)
        .then((data) => setUser(data))
        .catch((err) => {
          console.error(err);
          setProfileMessage("No se pudo cargar el perfil.");
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
      setProfileMessage("ID de usuario inválido.");
    }
  }, []);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage("");

    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = storedUser?.id || storedUser?.id_usuario;

      const updated = await updateUserProfile(userId, {
        nombre: user?.nombre,
        apellido: user?.apellido,
        universidad: user?.universidad,
        carrera: user?.carrera,
      });

      setUser(updated.usuario || null);
      setProfileMessage("Perfil actualizado correctamente.");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Error al actualizar el perfil.";
      setProfileMessage(message);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      setPasswordMessage(
        "La nueva contraseña debe tener al menos 6 caracteres."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage("Las contraseñas no coinciden.");
      return;
    }

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/actualizar-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token: localStorage.getItem("token"),
            newPassword,
          }),
        }
      );

      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Error al actualizar contraseña");

      setPasswordMessage("¡Contraseña actualizada exitosamente!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Error al cambiar contraseña";
      setPasswordMessage(message);
    }
  };

  if (loading) return <p>Cargando perfil...</p>;

  return (
    <div className="perfil-page-container">
      {loading && <PantallaDeCarga />}
      <header className="perfil-header">
        <div className="perfil-header-text">
          <h1>Mi Perfil</h1>
          <p>Actualiza tu información personal y contraseña.</p>
        </div>

        <button
          className="logout-btn"
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            globalThis.location.href = "/login";
          }}
        >
          <img
            src={logoutIcon}
            alt="Cerrar sesión"
            className="logout-icon"
          />
          <span>Cerrar sesión</span>
        </button>
      </header>

      <div className="perfil-content-scroll">
        <div className="perfil-grid-layout">
          <div className="form-card">
            <h2>Información Personal</h2>
            <form onSubmit={handleProfileSubmit}>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={user?.email || ""}
                  onChange={(e) => setUser({ ...user, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="nombre">Nombre</label>
                <input
                  id="nombre"
                  type="text"
                  value={user?.nombre || ""}
                  onChange={(e) => setUser({ ...user, nombre: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="apellido">Apellido</label>
                <input
                  id="apellido"
                  type="text"
                  value={user?.apellido || ""}
                  onChange={(e) =>
                    setUser({ ...user, apellido: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label htmlFor="universidad">Universidad</label>
                <input
                  id="universidad"
                  type="text"
                  value={user?.universidad || ""}
                  onChange={(e) =>
                    setUser({ ...user, universidad: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label htmlFor="carrera">Carrera</label>
                <input
                  id="carrera"
                  type="text"
                  value={user?.carrera || ""}
                  onChange={(e) =>
                    setUser({ ...user, carrera: e.target.value })
                  }
                />
              </div>

              {profileMessage && (
                <p className="success-message">{profileMessage}</p>
              )}

              <div className="form-actions">
                <button type="submit" className="save-btn">
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>

          <div className="form-card">
            <h2>Cambiar Contraseña</h2>
            <form onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label htmlFor="current-password">Contraseña Actual</label>
                <input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="new-password">Nueva Contraseña</label>
                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="confirm-password">Confirmar Contraseña</label>
                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              {passwordMessage && (
                <p
                  className={
                    passwordMessage.includes("exitosamente")
                      ? "success-message"
                      : "error-message"
                  }
                >
                  {passwordMessage}
                </p>
              )}

              <div className="form-actions">
                <button type="submit" className="save-btn">
                  Actualizar Contraseña
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerfilPage;
