import React, { useState } from "react";
import { FaStar } from "react-icons/fa";
import "./ModalCalificarIntercambio.css";

interface Intercambio {
  id_intercambio: string;
  tipo_transaccion: string;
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
}

interface Props {
  intercambio: Intercambio;
  onClose: () => void;
  onSubmit: (data: {
    id_intercambio: string;
    id_usuario_calificado: string;
    puntaje: number;
    comentario: string;
  }) => Promise<void>;
}

const ModalCalificarIntercambio: React.FC<Props> = ({
  intercambio,
  onClose,
  onSubmit,
}) => {
  const [puntaje, setPuntaje] = useState(0);
  const [hover, setHover] = useState(0);
  const [comentario, setComentario] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const tipoTexto =
    intercambio.tipo_transaccion === "prestamo" ? "préstamo" : "intercambio";
  const tipoIcono = intercambio.tipo_transaccion === "prestamo" ? "📤" : "🔄";

  const handleSubmit = async () => {
    if (puntaje === 0) {
      setError("Por favor selecciona una calificación");
      return;
    }

    if (!comentario.trim()) {
      setError("Por favor escribe un comentario");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onSubmit({
        id_intercambio: intercambio.id_intercambio,
        id_usuario_calificado: intercambio.otraPersona.id_usuario,
        puntaje,
        comentario: comentario.trim(),
      });
      onClose();
    } catch (err) {
      const errorObj = err as unknown as { message?: string };
      setError(errorObj.message || "Error al enviar calificación");
    } finally {
      setLoading(false);
    }
  };

  const getPuntajeTexto = () => {
    if (puntaje === 0) return "Selecciona una calificación";
    if (puntaje === 1) return "Muy mala experiencia";
    if (puntaje === 2) return "Mala experiencia";
    if (puntaje === 3) return "Experiencia regular";
    if (puntaje === 4) return "Buena experiencia";
    if (puntaje === 5) return "¡Excelente experiencia!";
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-calificar-container"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close-btn" onClick={onClose}>
          ✕
        </button>

        <h2 className="modal-title">Califica tu experiencia</h2>

        {/* Contexto del intercambio */}
        <div className="modal-intercambio-info">
          <div className="intercambio-header">
            {intercambio.libro.foto_url && (
              <img
                src={intercambio.libro.foto_url}
                alt={intercambio.libro.titulo}
                className="libro-thumbnail"
              />
            )}
            <div className="intercambio-detalles">
              <p className="intercambio-tipo">
                {tipoIcono}{" "}
                {tipoTexto.charAt(0).toUpperCase() + tipoTexto.slice(1)} de:
              </p>
              <p className="libro-titulo">{intercambio.libro.titulo}</p>
              <p className="libro-autor">{intercambio.libro.autor}</p>
            </div>
          </div>

          <div className="calificando-a">
            <p className="calificando-label">Calificando a:</p>
            <p className="calificando-nombre">
              {intercambio.otraPersona.nombre}{" "}
              {intercambio.otraPersona.apellido}
            </p>
          </div>
        </div>

        {/* Estrellas */}
        <div className="calificacion-section">
          <label className="calificacion-label">
            ¿Cómo fue tu experiencia con {intercambio.otraPersona.nombre}?
          </label>
          <div className="estrellas-container">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setPuntaje(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                className="estrella-btn"
              >
                <FaStar
                  className={
                    star <= (hover || puntaje)
                      ? "estrella-activa"
                      : "estrella-inactiva"
                  }
                />
              </button>
            ))}
          </div>
          <p className="puntaje-texto">{getPuntajeTexto()}</p>
        </div>

        {/* Comentario */}
        <div className="comentario-section">
          <label className="comentario-label">Comentario</label>
          <textarea
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder={`Cuéntanos sobre tu ${tipoTexto} con ${intercambio.otraPersona.nombre}...`}
            className="comentario-textarea"
            maxLength={500}
          />
          <p className="comentario-counter">{comentario.length}/500</p>
        </div>

        {/* Error */}
        {error && <p className="modal-error">{error}</p>}

        {/* Botones */}
        <div className="modal-actions">
          <button onClick={onClose} className="btn-cancelar" disabled={loading}>
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            className="btn-enviar"
            disabled={loading || puntaje === 0}
          >
            {loading ? "Enviando..." : "Enviar calificación"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalCalificarIntercambio;
