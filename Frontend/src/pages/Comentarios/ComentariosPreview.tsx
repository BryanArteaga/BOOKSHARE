import React, { useEffect, useState } from "react";
import ComentarioList from "./ListaComments";
import { getCalificacionesLibro } from "../../api/calificaciones";

interface Props {
  idLibro: string;
}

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

const ComentariosPreview: React.FC<Props> = ({ idLibro }) => {
  const [comentarios, setComentarios] = useState<Comentario[]>([]);

  const cargar = React.useCallback(async () => {
    try {
      const data = await getCalificacionesLibro(idLibro);
      // Solo mostrar los primeros 2 comentarios en preview
      setComentarios(data.slice(0, 2));
    } catch (error) {
      console.error("Error al cargar comentarios:", error);
    }
  }, [idLibro]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return (
    <div className="comentarios-section">
      <h3 className="comentarios-title">Comentarios recientes</h3>
      {comentarios.length === 0 ? (
        <p className="comentarios-empty">Aún no hay comentarios.</p>
      ) : (
        <ComentarioList comentarios={comentarios} onUpdate={cargar} />
      )}
    </div>
  );
};

export default ComentariosPreview;
