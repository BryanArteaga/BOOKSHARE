import React, { useState, useEffect } from "react";
import "./PublicarLibroPage.css";
import { createBook } from "../../api/books.ts";
import PantallaDeCarga from "../../components/PantallaCarga/PantallaDeCarga.tsx";

type EstadoLibro = "Nuevo" | "Usado" | "Deteriorado";

const PublicarLibroPage: React.FC = () => {
  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [materia, setMateria] = useState("");
  const [estado, setEstado] = useState<EstadoLibro>("Nuevo");
  const [descripcion, setDescripcion] = useState("");
  const [imagen, setImagen] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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
      setMessage("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    if (!titulo || !autor || !materia || !descripcion || !imagen) {
      setMessage("Por favor, completa todos los campos y sube una imagen.");
      setLoading(false);
      return;
    }

    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = storedUser?.id || storedUser?.id_usuario;
      if (!userId) throw new Error("Usuario no autenticado.");

      const formData = new FormData();
      formData.append("titulo", titulo);
      formData.append("autor", autor);
      formData.append("materia", materia);
      formData.append("estado", estado);
      formData.append("descripcion", descripcion);
      formData.append("disponible", "true");
      formData.append("fecha_publicacion", new Date().toISOString());
      formData.append("id_usuario", userId);
      formData.append("foto", imagen);

      const data = await createBook(formData);
      console.log("Libro publicado:", data);

      setMessage("¡Libro publicado con éxito!");
      setTitulo("");
      setAutor("");
      setMateria("");
      setDescripcion("");
      setEstado("Nuevo");
      setImagen(null);
      setPreviewUrl(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Error al publicar libro.";
      setMessage(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="publicar-page-container">
      {loading && <PantallaDeCarga />}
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
                  <img
                    src={previewUrl}
                    alt="Vista previa"
                    className="image-preview"
                  />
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
              <label htmlFor="materia">Materia</label>
              <input
                type="text"
                id="materia"
                value={materia}
                onChange={(e) => setMateria(e.target.value)}
                placeholder="Ej: Matemáticas, Cálculo"
              />
            </div>

            <div className="form-group">
              <label htmlFor="estado">Estado del Libro</label>
              <select
                id="estado"
                value={estado}
                onChange={(e) => setEstado(e.target.value as EstadoLibro)}
              >
                <option value="Nuevo">Nuevo</option>
                <option value="Usado">Usado</option>
                <option value="Deteriorado">Deteriorado</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="descripcion">Descripción</label>
              <input
                type="text"
                id="descripcion"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Agrega una breve descripción del libro..."
              />
            </div>

            {message && (
              <p
                className={
                  message.includes("éxito")
                    ? "success-message"
                    : "error-message"
                }
              >
                {message}
              </p>
            )}

            <div className="form-actions">
              <button type="submit" className="save-btn" disabled={loading}>
                {loading ? "Publicando..." : "Publicar Libro"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PublicarLibroPage;
