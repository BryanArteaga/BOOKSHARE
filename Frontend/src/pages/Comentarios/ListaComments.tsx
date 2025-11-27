import React, { useState } from "react";
import "./Listacomments.css";
import {
  likeCalificacion,
  dislikeCalificacion,
  eliminarCalificacion,
  editarCalificacion,
} from "../../api/calificaciones";

interface Comentario {
  id?: string;
  usuario_nombre: string;
  contenido: string;
  fecha: string;
  likes: number;
  dislikes: number;
  userReaction: "like" | "dislike" | null;
  es_mio: boolean;
  puntaje: number;
}

interface Props {
  comentarios: Comentario[];
  onUpdate: () => void;
}

const ComentarioList: React.FC<Props> = ({ comentarios, onUpdate }) => {
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nuevoTexto, setNuevoTexto] = useState("");

  const iniciarEdicion = (c: Comentario) => {
    if (c.id) {
      setEditandoId(c.id);
      setNuevoTexto(c.contenido);
    }
  };

  const guardarEdicion = async (id: string) => {
    if (!nuevoTexto.trim()) return;
    await editarCalificacion(id, nuevoTexto);
    setEditandoId(null);
    onUpdate();
  };

  const borrarComentario = async (id: string) => {
    if (confirm("¿Eliminar comentario?")) {
      await eliminarCalificacion(id);
      onUpdate();
    }
  };

  const handleLike = async (id?: string) => {
    await likeCalificacion(id);
    onUpdate();
  };

  const handleDislike = async (id?: string) => {
    await dislikeCalificacion(id);
    onUpdate();
  };

  return (
    <div className="comentarios-list">
      {comentarios.length === 0 ? (
        <p className="comentarios-empty">Aún no hay comentarios.</p>
      ) : (
        comentarios.map((c) => (
          <div key={c.id} className="comentario-item">
            <h4 className="comentario-autor">{c.usuario_nombre}</h4>

            {editandoId === c.id ? (
              <>
                <textarea
                  className="comentario-editar-textarea"
                  value={nuevoTexto}
                  onChange={(e) => setNuevoTexto(e.target.value)}
                />

                <div className="comentario-editar-botones">
                  <button
                    onClick={() => {
                      if (c.id) guardarEdicion(c.id);
                    }}
                    className="btn-save"
                  >
                    Guardar
                  </button>
                  <button
                    onClick={() => setEditandoId(null)}
                    className="btn-cancel"
                  >
                    Cancelar
                  </button>
                </div>
              </>
            ) : (
              <p className="comentario-texto">{c.contenido}</p>
            )}

            <div className="comentario-actions">
              <button
                className={
                  c.userReaction === "like" ? "btn-like active" : "btn-like"
                }
                onClick={() => handleLike(c.id)}
              >
                👍 {c.likes}
              </button>

              <button
                className={
                  c.userReaction === "dislike"
                    ? "btn-dislike active"
                    : "btn-dislike"
                }
                onClick={() => handleDislike(c.id)}
              >
                👎 {c.dislikes}
              </button>

              {c.es_mio && editandoId !== c.id && (
                <>
                  <button
                    className="btn-edit"
                    onClick={() => iniciarEdicion(c)}
                  >
                    ✏ Editar
                  </button>

                  <button
                    className="btn-delete"
                    onClick={() => {
                      if (c.id) borrarComentario(c.id);
                    }}
                  >
                    🗑 Eliminar
                  </button>
                </>
              )}
            </div>

            <span className="comentario-fecha">
              {new Date(c.fecha).toLocaleDateString()}
            </span>
          </div>
        ))
      )}
    </div>
  );
};

export default ComentarioList;
