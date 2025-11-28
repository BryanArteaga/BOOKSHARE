import React, { useState } from "react";
import { FaStar } from "react-icons/fa";
import "./Comentarios.css";
import { crearCalificacion } from "../../api/calificaciones";

interface Props {
  idLibro: string;
  idUsuarioCalificado?: string;
  onCommentAdded: () => void;
}

const ComentarioForm: React.FC<Props> = ({
  idLibro,
  idUsuarioCalificado,
  onCommentAdded,
}) => {
  const [contenido, setContenido] = useState("");
  const [puntaje, setPuntaje] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enviar = async () => {
    setError(null);
    if (!contenido.trim()) {
      setError("El comentario no puede estar vacío.");
      return;
    }
    if (puntaje <= 0) {
      setError("Por favor califica con al menos 1 estrella.");
      return;
    }

    setLoading(true);
    try {
      await crearCalificacion(idLibro, contenido, puntaje, idUsuarioCalificado);
      setContenido("");
      setPuntaje(0);
      onCommentAdded();
    } catch (e: unknown) {
      console.error(e);

      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("Error al enviar comentario");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="comentario-form">
      <label htmlFor="comentario-text" style={{ fontWeight: 600 }}>
        Tu comentario
      </label>
      <textarea
        id="comentario-text"
        placeholder="Escribe un comentario..."
        value={contenido}
        onChange={(e) => setContenido(e.target.value)}
      ></textarea>

      <div className="rating-row" style={{ marginTop: "0.6rem" }}>
        <span style={{ marginRight: "0.6rem", fontWeight: 600 }}>
          Tu calificación:
        </span>
        <div className="rating-stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={`rating-star ${n <= puntaje ? "selected" : ""}`}
              onClick={() => setPuntaje(n)}
              aria-label={`${n} estrellas`}
            >
              <FaStar />
            </button>
          ))}
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <button
        onClick={enviar}
        disabled={loading}
        className="submit-comment-btn"
      >
        {loading ? "Enviando..." : "Comentar"}
      </button>
    </div>
  );
};

export default ComentarioForm;
