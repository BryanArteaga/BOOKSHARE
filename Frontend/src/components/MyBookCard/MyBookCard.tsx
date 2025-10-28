import React from 'react';
import { Link } from 'react-router-dom';
import './MyBookCard.css';


interface BookCardProps {
  id: string | number;
  title: string;
  subtitle: string;
  coverUrl: string;
  tags: string[];
}

const BookCard: React.FC<BookCardProps> = ({ id, title, subtitle, coverUrl, tags }) => {
  return (
    <div className="book-card">
      <div className="book-cover-container">
        <img src={coverUrl} alt={title} className="book-cover" />
        <h3 className="book-title-overlay">{title}</h3>
      </div>
      <div className="book-info">
        <p className="book-subtitle">{subtitle}</p>
        <div className="book-tags">
          {tags.map((tag, index) => (
            <span key={index} className="book-tag">
              {tag}
            </span>
          ))}
        </div>
        
        {/*
          Cambiamos <a> por <Link> y usamos la ruta dinámica 
        */}
        <Link to={`/libro/${id}`} className="view-book-btn">
          Ver Libro
        </Link>
      </div>
    </div>
  );
};

export default BookCard;