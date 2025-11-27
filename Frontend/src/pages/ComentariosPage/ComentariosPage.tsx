import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import ComentariosSection from "../Comentarios/Comments";
import { getBookById } from "../../api/books";

const ComentariosPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [idUsuarioCalificado, setIdUsuarioCalificado] = useState<string>();

  useEffect(() => {
    const fetchBookOwner = async () => {
      try {
        if (!id) return;
        const libro = await getBookById(id);
        setIdUsuarioCalificado(libro.id_usuario);
      } catch (error) {
        console.error("Error al obtener dueño del libro:", error);
      }
    };
    fetchBookOwner();
  }, [id]);

  if (!id) return <div>No se encontró el libro.</div>;

  return (
    <div style={{ padding: "1rem" }}>
      <h2>Comentarios</h2>
      <ComentariosSection
        idLibro={id}
        idUsuarioCalificado={idUsuarioCalificado}
      />
      <div style={{ marginTop: "1rem" }}>
        <Link to={`/libro/${id}`} className="chat-btn">
          Volver al libro
        </Link>
      </div>
    </div>
  );
};

export default ComentariosPage;
