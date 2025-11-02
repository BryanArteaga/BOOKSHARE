import React from 'react';
import { useParams, Link } from 'react-router-dom';
import StarRating from '../../components/StarRating/StarRating';
import './VerLibroPage.css';

// --- DATOS DE SIMULACIÓN (Combinamos datos de varios mocks) ---
const mockBookDatabase = [
  { 
    id: '1', 
    title: 'Cálculo', 
    subtitle: 'Cálculo de una Variable', 
    autor: 'James Stewart',
    coverUrl: 'https://placehold.co/400x500/007bff/white?text=%20', 
    tags: ['Matemáticas', 'Usado', 'Cálculo'],
    tipo: 'intercambio',
    publisher: {
      name: 'Denyer Meza',
      rating: 4.5
    }
  },
  { 
    id: '2', 
    title: 'Física', 
    subtitle: 'Física Universitaria Vol. 1', 
    autor: 'Sears y Zemansky',
    coverUrl: 'https://placehold.co/400x500/28a745/white?text=%20', 
    tags: ['Física', 'Nuevo'],
    tipo: 'prestamo',
    publisher: {
      name: 'Ana García',
      rating: 5
    }
  },
];
// --- FIN DE DATOS DE SIMULACIÓN ---


const VerLibroPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  
  const libro = mockBookDatabase.find(b => b.id === id);

  if (!libro) {
    return (
      <div className="ver-libro-container not-found">
        <h2>Libro no encontrado</h2>
        <p>No pudimos encontrar el libro que estás buscando.</p>
        <Link to="/" className="chat-btn">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div className="ver-libro-layout">
      <div className="libro-cover-wrapper">
        <img src={libro.coverUrl} alt={libro.subtitle} className="libro-cover-full" />
      </div>

      <div className="libro-details-wrapper">
        <h1 className="libro-title">{libro.title}</h1>
        <h2 className="libro-subtitle">{libro.subtitle}</h2>
        <p className="libro-author">por {libro.autor}</p>

        <span className={`libro-tipo-badge tipo-${libro.tipo}`}>
          {libro.tipo === 'prestamo' ? 'Préstamo' : 'Intercambio'}
        </span>
        
        <div className="libro-publisher-info">
          <span>Publicado por:</span>
          <strong>{libro.publisher.name}</strong>
          <StarRating rating={libro.publisher.rating} />
        </div>

        <div className="libro-tags-section">
          <h3>Materia / Tags</h3>
          <div className="libro-tags-list">
            {libro.tags.map((tag, index) => (
              <span key={index} className="libro-tag-item">
                {tag}
              </span>
            ))}
          </div>
        </div>
        
        <Link to={`/chat/${libro.publisher.name}`} className="chat-btn">
          Iniciar Chat para Negociar
        </Link>
      </div>
    </div>
  );
};

export default VerLibroPage;