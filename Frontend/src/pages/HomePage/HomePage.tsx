import React, { useEffect, useState } from "react";
import BookCard from "../../components/BookCard/BookCard";
import "./HomePage.css";

// --- DATOS DE SIMULACIÓN  ---
const mockBooks = [
  {
    id: 1,
    title: "Cálculo",
    subtitle: "Cálculo de una Variable",
    coverUrl: "https://placehold.co/200x250/007bff/white?text=%20",
    tags: ["Matemáticas", "Usado"],
  },
  {
    id: 2,
    title: "Física",
    subtitle: "Física Universitaria Vol. 1",
    coverUrl: "https://placehold.co/200x250/28a745/white?text=%20",
    tags: ["Física", "Nuevo"],
  },
  {
    id: 3,
    title: "Quijote",
    subtitle: "Don Quijote de la Mancha",
    coverUrl: "https://placehold.co/200x250/dc3545/white?text=%20",
    tags: ["Literatura", "Intercambio"],
  },
  {
    id: 4,
    title: "POO",
    subtitle: "Programación Orientada a Objetos",
    coverUrl: "https://placehold.co/200x250/ffc107/black?text=%20",
    tags: ["Computación", "Préstamo"],
  },
  {
    id: 5,
    title: "Álgebra",
    subtitle: "Álgebra Lineal",
    coverUrl: "https://placehold.co/200x250/17a2b8/white?text=%20",
    tags: ["Matemáticas", "Usado"],
  },
  {
    id: 6,
    title: "Historia",
    subtitle: "Historia del Ecuador",
    coverUrl: "https://placehold.co/200x250/6f42c1/white?text=%20",
    tags: ["Historia", "Colección"],
  },
  {
    id: 7,
    title: "Anatomía",
    subtitle: "Atlas de Anatomía Humana",
    coverUrl: "https://placehold.co/200x250/fd7e14/white?text=%20",
    tags: ["Medicina", "Usado"],
  },
  {
    id: 8,
    title: "Química",
    subtitle: "Química Orgánica",
    coverUrl: "https://placehold.co/200x250/e83e8c/white?text=%20",
    tags: ["Química", "Nuevo"],
  },
  {
    id: 9,
    title: "Filosofía",
    subtitle: "Introducción a la Filosofía",
    coverUrl: "https://placehold.co/200x250/6610f2/white?text=%20",
    tags: ["Humanidades", "Usado"],
  },
  {
    id: 10,
    title: "Economía",
    subtitle: "Principios de Economía",
    coverUrl: "https://placehold.co/200x250/20c997/white?text=%20",
    tags: ["Economía", "Préstamo"],
  },
];
// --- FIN DE DATOS DE SIMULACIÓN ---

const HomePage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    document.body.classList.add("home-page");
    return () => document.body.classList.remove("home-page");
  }, []);

  const filteredBooks = mockBooks.filter(
    (book) =>
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.subtitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.tags.some((tag) =>
        tag.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  return (
    <main className="home-content">
      {/* --- ESTE ES EL HEADER FIJO --- */}
      <header className="content-header">
        <h1>Libros Disponibles</h1>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Buscar libros por título, materia o estado..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button className="search-button">Buscar</button>
        </div>
      </header>

      {/* --- ESTE ES EL CONTENEDOR DE LIBROS CON SCROLL --- */}
      <section className="book-grid-container">
        <div className="book-grid">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              id={String(book.id)}
              title={book.title}
              subtitle={book.subtitle}
              coverUrl={book.coverUrl}
              tags={book.tags}
            />
          ))}
          {filteredBooks.length === 0 && (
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
