import React, { useEffect, useState } from "react";
import {
  getIntercambiosCompletados,
  devolverPrestamo,
} from "../../api/intercambio";
import { crearCalificacionIntercambio } from "../../api/calificaciones";
import ModalCalificarIntercambio from "../../components/ModalCalificar/ModalCalificarIntercambio";
import PantallaDeCarga from "../../components/PantallaCarga/PantallaDeCarga";
import "./MisIntercambiosPage.css";

interface Intercambio {
  id_intercambio: string;
  tipo_transaccion: string;
  fecha_solicitud: string;
  estado: string;
  libro: {
    titulo: string;
    autor: string;
    foto_url?: string;
  };
  otraPersona: {
    id_usuario: string;
    nombre: string;
    apellido: string;
  };
  yaCalifique: boolean;
  puedeCalificar: boolean;
  id_usuario_duenio: string;
}

const MisIntercambiosPage: React.FC = () => {
  const [intercambios, setIntercambios] = useState<Intercambio[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalCalificar, setModalCalificar] = useState<Intercambio | null>(
    null
  );
  const [mensaje, setMensaje] = useState("");

  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = storedUser.id_usuario || storedUser.id;

  const cargarIntercambios = async () => {
    setLoading(true);
    try {
      const data = await getIntercambiosCompletados(userId);
      setIntercambios(data);
    } catch (error) {
      console.error("Error al cargar intercambios:", error);
      setMensaje("Error al cargar intercambios");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarIntercambios();
    // eslint-disable-next-line
  }, []);

  const handleCalificar = async (data: {
    id_intercambio: string;
    id_usuario_calificado: string;
    puntaje: number;
    comentario: string;
  }) => {
    try {
      await crearCalificacionIntercambio(data);
      setMensaje("¡Calificación enviada correctamente!");
      setTimeout(() => setMensaje(""), 3000);
      cargarIntercambios();
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new Error(error.message);
      }
      throw new Error("Error al enviar calificación");
    }
  };

  const handleDevolver = async (idIntercambio: string) => {
    if (!confirm("¿Confirmas que el libro ha sido devuelto?")) return;

    try {
      await devolverPrestamo(idIntercambio);
      setMensaje("¡Préstamo marcado como devuelto!");
      setTimeout(() => setMensaje(""), 3000);
      cargarIntercambios();
    } catch (error: unknown) {
      if (error instanceof Error) {
        alert(error.message);
      } else {
        alert("Error al marcar como devuelto");
      }
    }
  };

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

  if (loading) return <PantallaDeCarga />;

  return (
    <div className="mis-intercambios-page">
      <header className="page-header">
        <h1>Mis Intercambios</h1>
        <p>Historial de intercambios y préstamos completados</p>
      </header>

      {mensaje && (
        <div className="mensaje-exito">
          <span>✔</span> {mensaje}
        </div>
      )}

      <div className="intercambios-container">
        {intercambios.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>No tienes intercambios completados</h3>
            <p>
              Una vez que completes un intercambio o préstamo, podrás ver el
              historial aquí.
            </p>
          </div>
        ) : (
          <div className="intercambios-grid">
            {intercambios.map((intercambio) => (
              <div
                key={intercambio.id_intercambio}
                className="intercambio-card"
              >
                <div className="card-image-container">
                  {/* ✅ Validar que libro y foto_url existan */}
                  {intercambio.libro?.foto_url ? (
                    <img
                      src={intercambio.libro.foto_url}
                      alt={intercambio.libro.titulo || "Libro"}
                      className="card-image"
                    />
                  ) : (
                    <div className="card-image-placeholder">📖</div>
                  )}
                  <span className="card-badge">
                    {getTipoIcono(intercambio.tipo_transaccion)}{" "}
                    {getTipoTexto(intercambio.tipo_transaccion)}
                  </span>
                </div>

                <div className="card-content">
                  {/* ✅ Validar que libro exista */}
                  <h3 className="card-titulo">
                    {intercambio.libro?.titulo || "Libro no disponible"}
                  </h3>
                  <p className="card-autor">
                    {intercambio.libro?.autor || "Autor desconocido"}
                  </p>

                  <div className="card-info">
                    <div className="info-item">
                      <span className="info-label">Con:</span>
                      <span className="info-value">
                        {intercambio.otraPersona.nombre}{" "}
                        {intercambio.otraPersona.apellido}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Fecha:</span>
                      <span className="info-value">
                        {formatFecha(intercambio.fecha_solicitud)}
                      </span>
                    </div>
                  </div>

                  <div className="card-actions">
                    {intercambio.puedeCalificar ? (
                      <button
                        onClick={() => setModalCalificar(intercambio)}
                        className="btn-calificar"
                      >
                        ⭐ Calificar a {intercambio.otraPersona.nombre}
                      </button>
                    ) : (
                      <div className="ya-calificado">
                        <span>✓</span> Ya calificaste este intercambio
                      </div>
                    )}

                    {intercambio.tipo_transaccion === "prestamo" &&
                      intercambio.estado === "completada" &&
                      String(intercambio.id_usuario_duenio) ===
                        String(userId) && (
                        <button
                          onClick={() =>
                            handleDevolver(intercambio.id_intercambio)
                          }
                          className="btn-devolver"
                        >
                          ✓ Marcar como devuelto
                        </button>
                      )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalCalificar && (
        <ModalCalificarIntercambio
          intercambio={modalCalificar}
          onClose={() => setModalCalificar(null)}
          onSubmit={handleCalificar}
        />
      )}
    </div>
  );
};

export default MisIntercambiosPage;
