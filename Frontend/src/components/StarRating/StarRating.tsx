import React from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';
import './StarRating.css';

interface StarRatingProps {
  rating: number; // El rating, ej: 4.5
  maxRating?: number; // El máximo, ej: 5 esto es de ejemplo claro que luego se conecta a la base de datos
}

const StarRating: React.FC<StarRatingProps> = ({ rating, maxRating = 5 }) => {
  const stars = [];
  
  // Lógica para mostrar estrellas llenas, medias y vacías
  for (let i = 1; i <= maxRating; i++) {
    if (i <= rating) {
      // Estrella llena
      stars.push(<FaStar key={i} />);
    } else if (i === Math.ceil(rating) && !Number.isInteger(rating)) {
      // Media estrella
      stars.push(<FaStarHalfAlt key={i} />);
    } else {
      // Estrella vacía
      stars.push(<FaRegStar key={i} />);
    }
  }

  return <div className="star-rating-container">{stars}</div>;
};

export default StarRating;