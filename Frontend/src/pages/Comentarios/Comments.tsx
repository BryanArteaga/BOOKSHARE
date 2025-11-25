import React, { useEffect, useState } from "react";
import ComentarioList from "./ListaComments";
import ComentarioForm from "./Formcomments";
import { getComentariosLibro } from "../../api/Comments";

interface Props {
  idLibro: string;
}

const ComentariosSection: React.FC<Props> = ({ idLibro }) => {
  const [comentarios, setComentarios] = useState([]);

  const cargar = React.useCallback(async () => {
    try {
      const data = await getComentariosLibro(idLibro);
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

      <ComentarioForm idLibro={idLibro} onCommentAdded={cargar} />
    </div>
  );
};

export default ComentariosSection;
