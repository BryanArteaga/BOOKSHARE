import React, { useEffect, useState } from "react";
import PantallaDeCarga from "../../components/PantallaCarga/PantallaDeCarga";
import Modal from "../../components/Modal/modal";
import {
  getSolicitudesEnviadas,
  getSolicitudesRecibidas,
  cancelarSolicitud,
  actualizarEstadoSolicitud,
} from "../../api/intercambio";
import "./SolicitudesPage.css";
import { useNavigate } from "react-router-dom";
import { getChatEntreUsuarios } from "../../api/chats";

interface Solicitud {
  id_intercambio: string;
  estado: string;
  comentario_final?: string | null;
  libro?: {
    titulo: string;
    autor: string;
  };
  solicitante?: {
    nombre: string;
    apellido: string;
  };
  id_usuario_solicitante?: string;
  id_usuario_duenio?: string;
}

const SolicitudesPage: React.FC = () => {
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = storedUser.id_usuario || storedUser.id;
  const navigate = useNavigate();
  const [enviadas, setEnviadas] = useState<Solicitud[]>([]);
  const [recibidas, setRecibidas] = useState<Solicitud[]>([]);

  const [loading, setLoading] = useState(true);

  // Modal para confirmaciones
  const [modalInfo, setModalInfo] = useState<null | {
    type: "cancel" | "accept" | "reject";
    solicitud: Solicitud;
  }>(null);

  const cargarSolicitudes = async () => {
    setLoading(true);
    try {
      const [dataEnviadas, dataRecibidas] = await Promise.all([
        getSolicitudesEnviadas(userId),
        getSolicitudesRecibidas(userId),
      ]);
      setEnviadas(dataEnviadas);
      setRecibidas(dataRecibidas);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarSolicitudes();
    // eslint-disable-next-line
  }, []);

  // Acciones
  const handleCancelar = async (id: string) => {
    await cancelarSolicitud(id);
    cargarSolicitudes();
    setModalInfo(null);
  };

  const handleAceptar = async (id: string) => {
    try {
      console.log("Aceptar solicitud - id:", id);
      // Llamamos al endpoint PUT /intercambio/:id -> espera que el backend devuelva { intercambio, chat }
      const resp = await actualizarEstadoSolicitud(id, "aceptada");
      console.log("Respuesta actualizarEstadoSolicitud:", resp);

      // Si backend devolvió chat (nuevo o existente), navegar directo
      if (resp?.chat?.id_chat) {
        console.log("Navegando al chat:", resp.chat.id_chat);
        navigate(`/chat/${resp.chat.id_chat}`);
      } else {
        // Si no hay chat en la respuesta, intentar buscarlo (fallback)
        const solicitud = recibidas.find((s) => s.id_intercambio === id);

        if (
          solicitud &&
          solicitud.id_usuario_solicitante &&
          solicitud.id_usuario_duenio
        ) {
          const chat = await getChatEntreUsuarios(
            solicitud.id_usuario_solicitante,
            solicitud.id_usuario_duenio
          );

          if (chat?.id_chat) navigate(`/chat/${chat.id_chat}`);
        }
      }

      // refrescar la lista
      cargarSolicitudes();
      setModalInfo(null);
    } catch (err) {
      console.error("Error al aceptar solicitud:", err);
      // opcional: mostrar un toast o mensaje de error en UI
      setModalInfo(null);
      cargarSolicitudes();
    }
  };

  const handleRechazar = async (id: string) => {
    await actualizarEstadoSolicitud(id, "rechazada");
    cargarSolicitudes();
    setModalInfo(null);
  };

  return (
    <div className="solicitudes-page">
      {loading && <PantallaDeCarga />}

      <h1>Solicitudes</h1>
      <div className="solicitudes-section">
        {/* --- Solicitudes Recibidas --- */}
        <div className="solicitudes-list">
          <h2>Solicitudes Recibidas</h2>
          {recibidas.length === 0 ? (
            <p>No tienes solicitudes recibidas.</p>
          ) : (
            recibidas.map((sol) => (
              <div key={sol.id_intercambio} className="sol-card">
                <div>
                  <b>
                    {sol.solicitante?.nombre} {sol.solicitante?.apellido}
                  </b>{" "}
                  Solicita: <b>{sol.libro?.titulo}</b>
                  <br />
                  Estado:{" "}
                  <span className={`estado-${sol.estado}`}>{sol.estado}</span>
                </div>
                {/* Aquí muestra el comentario del solicitante */}
                {sol.comentario_final && (
                  <div className="sol-mensaje">{sol.comentario_final}</div>
                )}
                {sol.estado === "pendiente" && (
                  <div className="acciones">
                    <button
                      onClick={() =>
                        setModalInfo({ type: "accept", solicitud: sol })
                      }
                    >
                      Aceptar
                    </button>
                    <button
                      onClick={() =>
                        setModalInfo({ type: "reject", solicitud: sol })
                      }
                    >
                      Rechazar
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* --- Solicitudes Enviadas --- */}
        <div className="solicitudes-list">
          <h2>Solicitudes Enviadas</h2>
          {enviadas.length === 0 ? (
            <p>No has enviado ninguna solicitud.</p>
          ) : (
            enviadas.map((sol) => (
              <div key={sol.id_intercambio} className="sol-card">
                <div>
                  <b>{sol.libro?.titulo}</b> a <b>{sol.libro?.autor}</b>
                  <br />
                  Estado:{" "}
                  <span className={`estado-${sol.estado}`}>{sol.estado}</span>
                </div>
                {/* Aquí muestra tu propio mensaje enviado con la solicitud */}
                {sol.comentario_final && (
                  <div className="sol-mensaje">{sol.comentario_final}</div>
                )}
                {sol.estado === "pendiente" && (
                  <div className="acciones">
                    <button
                      onClick={() =>
                        setModalInfo({ type: "cancel", solicitud: sol })
                      }
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {modalInfo && (
        <Modal
          title={
            modalInfo.type === "cancel"
              ? "Cancelar Solicitud"
              : modalInfo.type === "accept"
              ? "Aceptar Solicitud"
              : "Rechazar Solicitud"
          }
          message={
            modalInfo.type === "cancel"
              ? "¿Seguro que quieres cancelar esta solicitud?"
              : modalInfo.type === "accept"
              ? "¿Seguro que quieres aceptar esta solicitud? Se desbloqueará el chat y el libro ya no estará disponible."
              : "¿Seguro que quieres rechazar esta solicitud?"
          }
          onConfirm={
            modalInfo.type === "cancel"
              ? () => handleCancelar(modalInfo.solicitud.id_intercambio)
              : modalInfo.type === "accept"
              ? () => handleAceptar(modalInfo.solicitud.id_intercambio)
              : () => handleRechazar(modalInfo.solicitud.id_intercambio)
          }
          onCancel={() => setModalInfo(null)}
        />
      )}
    </div>
  );
};

export default SolicitudesPage;
