import React, { useEffect, useState } from "react";
import ComentarioList from "./ListaComments";
import ComentarioForm from "./Formcomments";
import { getCalificacionesLibro } from "../../api/calificaciones";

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
  idLibro: string;
  idUsuarioCalificado?: string; 
}

const ComentariosSection: React.FC<Props> = ({
  idLibro,
  idUsuarioCalificado,
}) => {
  const [comentarios, setComentarios] = useState<Comentario[]>([]);

  const cargar = React.useCallback(async () => {
    try {
      const data = await getCalificacionesLibro(idLibro);
      setComentarios(data);
    } catch (error) {
      console.error("Error al cargar comentarios:", error);
    }
  }, [idLibro]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return (
    <div className="comentarios-section">
      <h3 className="comentarios-title">Comentarios</h3>

      <ComentarioList comentarios={comentarios} onUpdate={cargar} />

      <ComentarioForm
        idLibro={idLibro}
        idUsuarioCalificado={idUsuarioCalificado}
        onCommentAdded={cargar}
      />
    </div>
  );
};

export default ComentariosSection;
