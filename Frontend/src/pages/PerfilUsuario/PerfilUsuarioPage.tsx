import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getUserProfileConCalificaciones } from "../../api/user";
import StarRating from "../../components/StarRating/StarRating";
import PantallaDeCarga from "../../components/PantallaCarga/PantallaDeCarga";
import "./PerfilUsuarioPage.css";

interface Calificacion {
  id_calificacion: string;
  puntaje: number;
  comentario: string;
  fecha: string;
  calificador: {
    nombre: string;
    apellido: string;
    universidad: string;
  };
  intercambio: {
    tipo_transaccion: string;
    fecha_solicitud: string;
    libro: {
      titulo: string;
      autor: string;
      foto_url?: string;
    };
  };
}

interface Usuario {
  id_usuario: string;
  nombre: string;
  apellido: string;
  universidad: string;
  carrera: string;
  reputacion: number;
}

interface Estadisticas {
  total: number;
  promedio: number;
  distribucion: {
    cinco: number;
    cuatro: number;
    tres: number;
    dos: number;
    uno: number;
  };
}

const PerfilUsuarioPage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [calificaciones, setCalificaciones] = useState<Calificacion[]>([]);
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarPerfil = async () => {
      if (!userId) return;
      setLoading(true);
      try {
        const data = await getUserProfileConCalificaciones(userId);
        setUsuario(data.usuario);
        setCalificaciones(data.calificaciones);
        setEstadisticas(data.estadisticas);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Error al cargar el perfil");
        }
      } finally {
        setLoading(false);
      }
    };

    cargarPerfil();
  }, [userId]);

  const getTipoIcono = (tipo: string) => {
    return tipo === "prestamo" ? "📤" : "🔄";
  };

  const getTipoTexto = (tipo: string) => {
    return tipo === "prestamo" ? "Préstamo" : "Intercambio";
  };

  const formatFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getPorcentaje = (cantidad: number) => {
    if (!estadisticas || estadisticas.total === 0) return 0;
    return Math.round((cantidad / estadisticas.total) * 100);
  };

  if (loading) return <PantallaDeCarga />;
  if (error || !usuario) {
    return (
      <div className="perfil-error">
        <h2>Usuario no encontrado</h2>
        <p>{error || "No se pudo cargar el perfil del usuario"}</p>
        <Link to="/home" className="btn-volver">
          Volver al inicio
        </Link>
      </div>
    );
  }

  return (
    <div className="perfil-usuario-page">
      {/* Header del perfil */}
      <div className="perfil-header-card">
        <div className="perfil-avatar">
          {usuario.nombre.charAt(0)}
          {usuario.apellido.charAt(0)}
        </div>
        <div className="perfil-info">
          <h1 className="perfil-nombre">
            {usuario.nombre} {usuario.apellido}
          </h1>
          <p className="perfil-universidad">
            {usuario.carrera} • {usuario.universidad}
          </p>
          <div className="perfil-rating">
            <StarRating rating={usuario.reputacion || 0} />
            <span className="rating-numero">
              {usuario.reputacion?.toFixed(1) || "0.0"}
            </span>
            <span className="rating-total">
              ({estadisticas?.total || 0}{" "}
              {estadisticas?.total === 1 ? "calificación" : "calificaciones"})
            </span>
          </div>
        </div>
      </div>

      {/* Estadísticas de calificaciones */}
      {estadisticas && estadisticas.total > 0 && (
        <div className="estadisticas-card">
          <h2 className="section-title">Distribución de calificaciones</h2>
          <div className="distribucion-grid">
            {[5, 4, 3, 2, 1].map((stars) => {
              const key =
                stars === 5
                  ? "cinco"
                  : stars === 4
                  ? "cuatro"
                  : stars === 3
                  ? "tres"
                  : stars === 2
                  ? "dos"
                  : "uno";
              const cantidad = estadisticas.distribucion[key];
              const porcentaje = getPorcentaje(cantidad);

              return (
                <div key={stars} className="distribucion-item">
                  <div className="distribucion-label">
                    {stars} <span className="star-icon">⭐</span>
                  </div>
                  <div className="distribucion-bar-container">
                    <div
                      className="distribucion-bar"
                      style={{ width: `${porcentaje}%` }}
                    />
                  </div>
                  <div className="distribucion-cantidad">
                    {cantidad} ({porcentaje}%)
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Calificaciones recibidas */}
      <div className="calificaciones-section">
        <h2 className="section-title">Calificaciones recibidas</h2>

        {calificaciones.length === 0 ? (
          <div className="empty-calificaciones">
            <div className="empty-icon">⭐</div>
            <p>Este usuario aún no tiene calificaciones</p>
          </div>
        ) : (
          <div className="calificaciones-list">
            {calificaciones.map((cal) => (
              <div key={cal.id_calificacion} className="calificacion-card">
                {/* Header con estrellas y nombre */}
                <div className="calificacion-header">
                  <div className="calificacion-usuario">
                    <div className="usuario-avatar-small">
                      {cal.calificador.nombre.charAt(0)}
                      {cal.calificador.apellido.charAt(0)}
                    </div>
                    <div>
                      <p className="usuario-nombre-cal">
                        {cal.calificador.nombre} {cal.calificador.apellido}
                      </p>
                      <p className="usuario-uni-cal">
                        {cal.calificador.universidad}
                      </p>
                    </div>
                  </div>
                  <div className="calificacion-meta">
                    <div className="calificacion-estrellas">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={
                            star <= cal.puntaje ? "star-filled" : "star-empty"
                          }
                        >
                          ⭐
                        </span>
                      ))}
                    </div>
                    <p className="calificacion-fecha">
                      {formatFecha(cal.fecha)}
                    </p>
                  </div>
                </div>

                {/* Comentario */}
                {cal.comentario && (
                  <p className="calificacion-comentario">"{cal.comentario}"</p>
                )}

                {/* Info del intercambio */}
                <div className="calificacion-libro">
                  {cal.intercambio.libro.foto_url && (
                    <img
                      src={cal.intercambio.libro.foto_url}
                      alt={cal.intercambio.libro.titulo}
                      className="libro-mini-img"
                    />
                  )}
                  <div className="libro-mini-info">
                    <p className="libro-mini-titulo">
                      📚 {cal.intercambio.libro.titulo}
                    </p>
                    <p className="libro-mini-tipo">
                      {getTipoIcono(cal.intercambio.tipo_transaccion)}{" "}
                      {getTipoTexto(cal.intercambio.tipo_transaccion)}{" "}
                      completado
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PerfilUsuarioPage;
