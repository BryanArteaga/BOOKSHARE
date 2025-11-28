/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import StarRating from "../../components/StarRating/StarRating";
import { getBookById } from "../../api/books";
import { crearSolicitudIntercambio } from "../../api/intercambio";
import { getUserProfile } from "../../api/user";
import ComentariosPreview from "../Comentarios/ComentariosPreview";
import SolicitudMensajeModal from "../../components/SolicitudMensajeModal/SolicitudMensajeModal";
import PantallaDeCarga from "../../components/PantallaCarga/PantallaDeCarga";
import "./VerLibroPage.css";

const VerLibroPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [libro, setLibro] = useState<any>(null);
  const [usuario, setUsuario] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = storedUser.id_usuario || storedUser.id;
  const [mensajeSolicitud, setMensajeSolicitud] = useState("");
  const [solicitudMensaje, setSolicitudMensaje] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const handleEnviarSolicitud = async () => {
    await handleSolicitarIntercambio(mensajeSolicitud);
    setShowModal(false);
  };

  const handleSolicitarIntercambio = async (msg: string) => {
    if (!libro || !userId || !usuario) return;
    setSolicitudMensaje(null);
    try {
      await crearSolicitudIntercambio({
        id_usuario_solicitante: userId,
        id_usuario_duenio: libro.id_usuario,
        id_libro: libro.id_libro,
        comentario_final: msg,
      });
      setSolicitudMensaje("Solicitud enviada correctamente.");
    } catch (err: any) {
      setSolicitudMensaje(err.message || "No se pudo enviar la solicitud.");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!id) return;
        const data = await getBookById(id);
        setLibro(data);
        if (!data.id_usuario) return;
        const userData = await getUserProfile(data.id_usuario);
        setUsuario(userData);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Error al obtener el libro.";
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <PantallaDeCarga />;
  if (error || !libro)
    return (
      <div className="ver-libro-container not-found">
        <h2>Libro no encontrado</h2>
        <p>{error || "No pudimos encontrar el libro que estás buscando."}</p>
        <Link to="/home" className="chat-btn">
          Volver al inicio
        </Link>
      </div>
    );

  return (
    <div className="ver-libro-layout">
      <div className="libro-cover-wrapper">
        <img
          src={libro.foto_url}
          alt={libro.titulo}
          className="libro-cover-full"
        />
      </div>
      <div className="libro-main-content">
        <div className="libro-info-col">
          <h1 className="libro-title">{libro.titulo}</h1>
          <div className="libro-author">por {libro.autor}</div>

          <div className="libro-estados-row-vertical">
            <div>
              <span className="libro-section-label">Estado:</span>
              <span
                className={`libro-tipo-badge tipo-${libro.estado.toLowerCase()}`}
              >
                {libro.estado}
              </span>
            </div>
            <div>
              <span className="libro-section-label">Disponibilidad:</span>
              <span
                className={`libro-disponible-badge ${
                  libro.disponible ? "disponible" : "no-disponible"
                }`}
              >
                {libro.disponible ? "Disponible" : "No disponible"}
              </span>
            </div>
          </div>

          <div className="libro-tags-section">
            <span className="libro-section-label">Materia:</span>
            <div className="libro-tags-list">
              {libro.materia.split(",").map((tag: string, index: number) => (
                <span key={index} className="libro-tag-item">
                  {tag.trim()}
                </span>
              ))}
            </div>
          </div>

          <div className="libro-descripcion">
            <span className="libro-section-label">Descripción:</span>
            <p>{libro.descripcion}</p>
          </div>

          <div className="libro-publicador-card">
            <h3 className="libro-section-label">Publicado por</h3>
            <Link
              to={`/perfil/${usuario.id_usuario}`}
              className="publisher-link"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className="publisher-info">
                <p className="publisher-user-public">
                  {usuario?.nombre} {usuario?.apellido}
                </p>
                <p className="publisher-details">
                  {usuario?.carrera} • {usuario?.universidad}
                </p>
                <StarRating rating={usuario.reputacion || 0} />
              </div>
            </Link>
           
            {libro.disponible && userId !== libro.id_usuario ? (
              <>
                <button
                  className="chat-btn"
                  onClick={() => setShowModal(true)}
                  style={{ marginTop: "1.2rem", width: "100%" }}
                >
                  Solicitar intercambio
                </button>
                {solicitudMensaje && (
                  <p
                    style={{
                      color: solicitudMensaje.includes("correctamente")
                        ? "green"
                        : "red",
                      marginTop: "0.5rem",
                      fontWeight: "600",
                    }}
                  >
                    {solicitudMensaje}
                  </p>
                )}
                <SolicitudMensajeModal
                  open={showModal}
                  mensaje={mensajeSolicitud}
                  onMensajeChange={setMensajeSolicitud}
                  onEnviar={handleEnviarSolicitud}
                  onCancel={() => setShowModal(false)}
                />
              </>
            ) : userId === libro.id_usuario ? (
              <p
                style={{
                  marginTop: "1.2rem",
                  color: "#999",
                  fontSize: "14px",
                  textAlign: "center",
                }}
              >
                Este es tu libro
              </p>
            ) : (
              <p
                style={{
                  marginTop: "1.2rem",
                  color: "#d93025",
                  fontSize: "14px",
                  textAlign: "center",
                  fontWeight: "600",
                }}
              >
                Este libro no está disponible
              </p>
            )}

            <div className="libro-comentarios-section">
              <h3 style={{ margin: "0 0 1rem 0", color: "#222" }}>
                Comentarios
              </h3>
              <ComentariosPreview idLibro={libro.id_libro} />
              <div style={{ marginTop: "1rem" }}>
                <a
                  href={`/libro/${libro.id_libro}/comentarios`}
                  className="chat-btn"
                  style={{
                    display: "inline-block",
                    fontSize: "0.9rem",
                    padding: "0.6rem 1.2rem",
                  }}
                >
                  Ver todos
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerLibroPage;
