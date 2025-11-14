import React, { useState } from "react";
import "./Comentarios.css";
import { crearComentario } from "../../api/Comments";

interface Props {
  idLibro: string;
  onCommentAdded: () => void;
}

const ComentarioForm: React.FC<Props> = ({ idLibro, onCommentAdded }) => {
  const [contenido, setContenido] = useState("");
  const [loading, setLoading] = useState(false);

  const enviar = async () => {
    if (!contenido.trim()) return;
    setLoading(true);
    try {
      await crearComentario(idLibro, contenido);
      setContenido("");
      onCommentAdded();
    } catch (e) {
      console.error(e);
      alert("Error al enviar comentario");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="comentario-form">
      <textarea
        placeholder="Escribe un comentario..."
        value={contenido}
        onChange={(e) => setContenido(e.target.value)}
      ></textarea>

      <button onClick={enviar} disabled={loading}>
        {loading ? "Enviando..." : "Comentar"}
      </button>
    </div>
  );
};

export default ComentarioForm;
