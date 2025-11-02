import React from 'react';
import MyBookCard from '../../components/MyBookCard/MyBookCard';
import './MisLibrosPage.css';

// --- DATOS DE SIMULACIÓN (Usamos los mismos de HomePage por ahora) ---
// En el futuro, aquí harías una consulta por el ID del usuario
const mockMyBooks = [
  { id: 1, title: 'Cálculo', subtitle: 'Cálculo de una Variable', coverUrl: 'https://placehold.co/200x250/007bff/white?text=%20', tags: ['Matemáticas', 'Usado'] },
  { id: 2, title: 'Física', subtitle: 'Física Universitaria Vol. 1', coverUrl: 'https://placehold.co/200x250/28a745/white?text=%20', tags: ['Física', 'Nuevo'] },
  { id: 4, title: 'POO', subtitle: 'Programación Orientada a Objetos', coverUrl: 'https://placehold.co/200x250/ffc107/black?text=%20', tags: ['Computación', 'Préstamo'] },
  { id: 9, title: 'Filosofía', subtitle: 'Introducción a la Filosofía', coverUrl: 'https://placehold.co/200x250/6610f2/white?text=%20', tags: ['Humanidades', 'Usado'] },
  { id: 10, title: 'Cálculo', subtitle: 'Cálculo de una Variable', coverUrl: 'https://placehold.co/200x250/007bff/white?text=%20', tags: ['Matemáticas', 'Usado'] },
  { id: 20, title: 'Física', subtitle: 'Física Universitaria Vol. 1', coverUrl: 'https://placehold.co/200x250/28a745/white?text=%20', tags: ['Física', 'Nuevo'] },
  { id: 40, title: 'POO', subtitle: 'Programación Orientada a Objetos', coverUrl: 'https://placehold.co/200x250/ffc107/black?text=%20', tags: ['Computación', 'Préstamo'] },
  { id: 90, title: 'Filosofía', subtitle: 'Introducción a la Filosofía', coverUrl: 'https://placehold.co/200x250/6610f2/white?text=%20', tags: ['Humanidades', 'Usado'] },
];

// --- FIN DE DATOS DE SIMULACIÓN ---


const MisLibrosPage: React.FC = () => {
  return (
    <main className="home-content"> 
      
      {/* --- HEADER FIJO --- */}
      <header className="content-header">
        <h1>Mis Libros</h1>
      </header>

      <section className="book-grid-container">
        
        {mockMyBooks.length > 0 ? (
          <div className="book-grid">
            {mockMyBooks.map(book => (
              <MyBookCard
                key={book.id}
                id={book.id}
                title={book.title}
                subtitle={book.subtitle} 
                coverUrl={book.coverUrl}
                tags={book.tags}
              />
            ))}
          </div>
        ) : (
          <p className="no-books-message">
            Aún no has publicado ningún libro. ¡Anímate a publicar!
          </p>
        )}
        
      </section>
      
    </main>
  );
};

export default MisLibrosPage;