import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import StarRating from "../../components/StarRating/StarRating";
import { getBookById } from "../../api/books";
import "./VerLibroPage.css";

interface Libro {
  id_libro: string;
  titulo: string;
  autor: string;
  materia: string;
  estado: string;
  descripcion: string;
  foto_url: string;
  disponible: boolean;
  fecha_publicacion: string;
  id_usuario: string;
  usuario_nombre?: string; // lo puedes incluir si el backend lo devuelve
}

const VerLibroPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [libro, setLibro] = useState<Libro | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        if (!id) return;
        const data = await getBookById(id);
        setLibro(data);
      } catch (err: unknown) {
        const message =
        err instanceof Error ? err.message : "Error al obtener el libro.";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  if (loading) {
    return (
      <div className="ver-libro-container">
        <p>Cargando libro...</p>
      </div>
    );
  }

  if (error || !libro) {
    return (
      <div className="ver-libro-container not-found">
        <h2>Libro no encontrado</h2>
        <p>{error || "No pudimos encontrar el libro que estás buscando."}</p>
        <Link to="/home" className="chat-btn">
          Volver al inicio
        </Link>
      </div>
    );
  }

  return (
    <div className="ver-libro-layout">
      <div className="libro-cover-wrapper">
        <img
          src={libro.foto_url}
          alt={libro.titulo}
          className="libro-cover-full"
        />
      </div>

      <div className="libro-details-wrapper">
        <h1 className="libro-title">{libro.titulo}</h1>
        <p className="libro-author">por {libro.autor}</p>

        <span className={`libro-tipo-badge tipo-${libro.estado.toLowerCase()}`}>
          {libro.estado}
        </span>

        <div className="libro-publisher-info">
          <span>Publicado por:</span>
          <strong>{libro.usuario_nombre || "Usuario desconocido"}</strong>
          <StarRating rating={4.5} />
        </div>

        <div className="libro-tags-section">
          <h3>Materia</h3>
          <div className="libro-tags-list">
            {libro.materia.split(",").map((tag, index) => (
              <span key={index} className="libro-tag-item">
                {tag.trim()}
              </span>
            ))}
          </div>
        </div>

        <div className="libro-descripcion">
          <h3>Descripción</h3>
          <p>{libro.descripcion}</p>
        </div>

        <Link
          to={`/chat/${libro.id_usuario}`}
          className="chat-btn"
        >
          Iniciar Chat para Negociar
        </Link>
      </div>
    </div>
  );
};

export default VerLibroPage;
