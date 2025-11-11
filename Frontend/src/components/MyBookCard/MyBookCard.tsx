import React from 'react';
import { Link } from 'react-router-dom';
import './MyBookCard.css';

interface MyBookCardProps {
  id: string | number;
  title: string;
  subtitle: string;
  coverUrl: string;
  tags: string[];
  onEdit?: () => void;
  onDelete?: () => void;
}

const MyBookCard: React.FC<MyBookCardProps> = ({
  id,
  title,
  subtitle,
  coverUrl,
  tags,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="my-book-card">
      <div className="my-book-cover-container">
        <img src={coverUrl} alt={title} className="my-book-cover" />
        <h3 className="my-book-title-overlay">{title}</h3>
      </div>
      <div className="my-book-info">
        <p className="my-book-subtitle">{subtitle}</p>
        <div className="my-book-tags">
          {tags.map((tag, index) => (
            <span key={index} className="my-book-tag">
              {tag}
            </span>
          ))}
        </div>

        <Link to={`/libro/${id}`} className="view-book-btn">
          Ver Libro
        </Link>

        {(onEdit || onDelete) && (
          <div className="my-book-actions">
            {onEdit && (
              <button className="action-btn edit-btn" onClick={onEdit}>
                Editar
              </button>
            )}
            {onDelete && (
              <button className="action-btn delete-btn" onClick={onDelete}>
                Eliminar
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookCard;
