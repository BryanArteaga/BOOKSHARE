import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import StarRating from "../../components/StarRating/StarRating";
import { getBookById } from "../../api/books";
import { getUserProfile } from "../../api/user";
import "./VerLibroPage.css";
import PantallaDeCarga from "../../components/PantallaCarga/PantallaDeCarga";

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
}

interface Usuario {
  nombre?: string;
  apellido?: string;
  universidad?: string;
  carrera?: string;
}

const VerLibroPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [libro, setLibro] = useState<Libro | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!id) return;

        const data = await getBookById(id);
        setLibro(data);
        console.log("LIBRO:", data);
        
        if (!data.id_usuario) {
          console.error("Libro sin id_usuario");
          return;
        }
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
  

  if (loading) {
    return (
      <div className="ver-libro-container">
        <PantallaDeCarga />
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

          <h3>Publicado por</h3>

          <div className="publisher-card">
            <img
              className="publisher-avatar"
            />

            <div>
              <strong>
                {usuario?.nombre} {usuario?.apellido}
              </strong>

              <p className="publisher-details">
                {usuario?.carrera} • {usuario?.universidad}
              </p>

              <StarRating rating={4.2} />
            </div>
          </div>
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

        <button className="chat-btn">
          Solicitar intercambio
        </button>

      </div>
    </div>
  );
};

export default VerLibroPage;