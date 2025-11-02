import React, { useState, useEffect } from 'react';
import './PublicarLibroPage.css';

// Definimos el tipo de publicación
type TipoPublicacion = 'prestamo' | 'intercambio';

const PublicarLibroPage: React.FC = () => {
  // Estados para el formulario
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [materia, setMateria] = useState('');
  const [tipo, setTipo] = useState<TipoPublicacion>('prestamo');
  const [imagen, setImagen] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!imagen) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(imagen);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imagen]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImagen(e.target.files[0]);
      setMessage('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    if (!titulo || !autor || !materia || !imagen) {
      setMessage('Por favor, completa todos los campos y sube una imagen.');
      return;
    }

    // Simulación de envío (sin backend)
    console.log('Publicando libro (simulado)...');
    console.log('Título:', titulo);
    console.log('Autor:', autor);
    console.log('Materia:', materia);
    console.log('Tipo:', tipo);
    console.log('Imagen:', imagen.name);

    setMessage('¡Libro publicado con éxito! (simulado)');

    // Limpiar formulario
    setTitulo('');
    setAutor('');
    setMateria('');
    setTipo('prestamo');
    setImagen(null);
    setPreviewUrl(null);
  };

  return (
    <div className="publicar-page-container">
      <header className="publicar-header">
        <h1>Publicar un Libro</h1>
        <p>Completa los detalles de tu libro para intercambio o préstamo.</p>
      </header>

      <div className="publicar-content-scroll">
        
        <div className="form-card-publicar">
          <form onSubmit={handleSubmit}>
            
            <h2>Portada del Libro</h2>
            <div className="form-group">
              <label htmlFor="imagen-upload" className="image-upload-label">
                {previewUrl ? (
                  <img src={previewUrl} alt="Vista previa" className="image-preview" />
                ) : (
                  <span>Haz clic para subir una foto</span>
                )}
              </label>
              <input
                type="file"
                id="imagen-upload"
                accept="image/png, image/jpeg"
                onChange={handleImageChange}
              />
            </div>

            <h2>Detalles del Libro</h2>
            <div className="form-group">
              <label htmlFor="titulo">Título del Libro</label>
              <input
                type="text"
                id="titulo"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej: Cálculo de una Variable"
              />
            </div>

            <div className="form-group">
              <label htmlFor="autor">Autor</label>
              <input
                type="text"
                id="autor"
                value={autor}
                onChange={(e) => setAutor(e.target.value)}
                placeholder="Ej: James Stewart"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="materia">Materia (Tags)</label>
              <input
                type="text"
                id="materia"
                value={materia}
                onChange={(e) => setMateria(e.target.value)}
                placeholder="Ej: Matemáticas, Cálculo, Usado"
              />
            </div>

            <div className="form-group">
              <label htmlFor="tipo">Tipo de Publicación</label>
              <select 
                id="tipo" 
                value={tipo} 
                onChange={(e) => setTipo(e.target.value as TipoPublicacion)}
              >
                <option value="prestamo">Préstamo</option>
                <option value="intercambio">Intercambio</option>
              </select>
            </div>
            
            {message && <p className={message.includes('éxito') ? 'success-message' : 'error-message'}>{message}</p>}
            
            <div className="form-actions">
              <button type="submit" className="save-btn">
                Publicar Libro
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PublicarLibroPage;