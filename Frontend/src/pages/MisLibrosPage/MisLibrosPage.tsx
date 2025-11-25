import React, { useEffect, useState } from "react";
import MyBookCard from "../../components/MyBookCard/MyBookCard";
import Modal from "../../components/Modal/modal";
import { getMyBooks, deleteBook } from "../../api/books.ts";
import { useNavigate } from "react-router-dom";
import "./MisLibrosPage.css";
import PantallaDeCarga from "../../components/PantallaCarga/PantallaDeCarga.tsx";

interface Libro {
  id_libro: string;
  titulo: string;
  autor: string;
  materia: string;
  estado: string;
  foto_url?: string;
}

const MisLibrosPage: React.FC = () => {
  const [books, setBooks] = useState<Libro[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookToDelete, setBookToDelete] = useState<Libro | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      window.location.href = "/login";
      return;
    }

    const parsed = JSON.parse(storedUser);
    const userId = parsed?.id || parsed?.id_usuario;

    if (userId) {
      getMyBooks(userId)
        .then((data) => setBooks(data))
        .catch((err) => {
          console.error(err);
          if (
            err.message?.includes("404") ||
            err.message?.includes("No se encontraron libros")
          ) {
            setBooks([]);
          } else {
            setError("Error al cargar tus libros.");
          }
        })
        .finally(() => setLoading(false));
    }
  }, []);

  const handleDelete = async () => {
    if (!bookToDelete) return;
    try {
      await deleteBook(bookToDelete.id_libro);
      setBooks((prev) =>
        prev.filter((book) => book.id_libro !== bookToDelete.id_libro)
      );
      setBookToDelete(null);
      setShowSuccessModal(true);
      setTimeout(() => setShowSuccessModal(false), 2000);
    } catch (err) {
      console.error(err);
      alert("Error al eliminar el libro.");
    }
  };

  if (loading)
    return <p className="no-books-message">Cargando tus libros...</p>;
  if (error) return <p className="no-books-message">{error}</p>;

  return (
    <main className="home-content">
      {loading && <PantallaDeCarga />}
      <header className="content-header">
        <h1>Mis Libros</h1>
      </header>

      <section className="book-grid-container">
        <div className="book-grid">
          {books.length > 0 ? (
            books.map((book) => (
              <MyBookCard
                key={book.id_libro}
                id={book.id_libro}
                title={book.titulo}
                subtitle={book.autor}
                coverUrl={
                  book.foto_url ||
                  "https://placehold.co/200x250?text=Sin+Portada"
                }
                tags={[book.materia, book.estado]}
                onEdit={() => navigate(`/editar-libro/${book.id_libro}`)}
                onDelete={() => setBookToDelete(book)}
              />
            ))
          ) : (
            <p className="no-books-message">
              Aún no has publicado ningún libro.
            </p>
          )}
        </div>
      </section>

      {bookToDelete && (
        <Modal
          title="¿Eliminar libro?"
          message={`¿Seguro que deseas eliminar "${bookToDelete.titulo}"?`}
          onCancel={() => setBookToDelete(null)}
          onConfirm={handleDelete}
          confirmText="Sí, eliminar"
          cancelText="Cancelar"
        />
      )}

      {showSuccessModal && (
        <Modal
          title="Libro eliminado"
          message="El libro se ha eliminado correctamente."
          type="success"
        />
      )}
    </main>
  );
};

export default MisLibrosPage;
