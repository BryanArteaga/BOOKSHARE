import React, { useEffect, useState } from "react";
import BookCard from "../../components/BookCard/BookCard";
import { apiFetch } from "../../api/client";
import "./HomePage.css";

interface Libro {
  id_libro: number;
  titulo: string;
  autor: string;
  materia: string;
  estado: string;
  descripcion: string;
  foto_url: string;
}

const HomePage: React.FC = () => {
  const [libros, setLibros] = useState<Libro[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Cargar libros reales del backend
  useEffect(() => {
    const cargarLibros = async () => {
      try {
        const data = await apiFetch("/api/libros", { method: "GET" });
        setLibros(data);
      } catch (err) {
        console.error(err);
        setError("No se pudieron cargar los libros.");
      } finally {
        setCargando(false);
      }
    };

    cargarLibros();
  }, []);

  // Filtro de búsqueda
  const librosFiltrados = libros.filter((book) => {
    const term = searchTerm.toLowerCase();

    return (
      book.titulo.toLowerCase().includes(term) ||
      book.autor.toLowerCase().includes(term) ||
      book.materia.toLowerCase().includes(term) ||
      book.estado.toLowerCase().includes(term) ||
      book.descripcion.toLowerCase().includes(term)
    );
  });

  if (cargando) {
    return <p className="loading-message">Cargando libros...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  return (
    <main className="home-content">
      <header className="content-header">
        <h1>Libros Disponibles</h1>

        <div className="search-bar">
          <input
            type="text"
            placeholder="Buscar por título, autor, materia o estado..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button className="search-button">Buscar</button>
        </div>
      </header>

      <section className="book-grid-container">
        <div className="book-grid">
          {librosFiltrados.map((book) => (
            <BookCard
              key={book.id_libro}
              id={book.id_libro}
              title={book.titulo}
              subtitle={book.autor}
              coverUrl={book.foto_url}
              tags={[book.materia, book.estado]}
            />
          ))}

          {librosFiltrados.length === 0 && (
            <p className="no-books-message">
              No se encontraron libros que coincidan con tu búsqueda.
            </p>
          )}
        </div>
      </section>
    </main>
  );
};

export default HomePage;
