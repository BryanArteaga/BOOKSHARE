import React, { useEffect, useState } from "react";
import "./EditarLibro.css"; 
import { getBookById, updateBook } from "../../api/books.ts";

type EstadoLibro = "Nuevo" | "Usado" | "Deteriorado" | "Otro";

interface Libro {
  id_libro: number;
  titulo: string;
  autor: string;
  materia: string;
  estado: EstadoLibro;
  descripcion: string;
  imagen_url: string;
}

const EditarLibro: React.FC<{ bookId: number }> = ({ bookId }) => {
  const [libro, setLibro] = useState<Libro | null>(null);

  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [estado, setEstado] = useState<EstadoLibro>("Nuevo");
  const [descripcion, setDescripcion] = useState("");

  const [imagenNueva, setImagenNueva] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchLibro = async () => {
      try {
        const data = await getBookById(String(bookId));
        setLibro(data);

        setTitulo(data.titulo);
        setAutor(data.autor);
        setEstado(data.estado);
        setDescripcion(data.descripcion);
        setPreviewUrl(data.imagen_url);

      } catch (error) {
        setMessage("Error al cargar el libro.");
      }
    };

    fetchLibro();
  }, [bookId]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImagenNueva(e.target.files[0]);
      setPreviewUrl(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("titulo", titulo);
      formData.append("autor", autor);
      formData.append("estado", estado);
      formData.append("descripcion", descripcion);

      formData.append("materia", libro?.materia || "");

      if (imagenNueva) formData.append("foto", imagenNueva);

      await updateBook(String(bookId), formData);

      setMessage("¡Libro actualizado con éxito!");
    } catch (error) {
      setMessage("Error al actualizar el libro.");
    } finally {
      setLoading(false);
    }
  };

  if (!libro) return <p>Cargando información...</p>;

  return (
    <div className="editar-page-container">
      <header className="editar-header">
        <h1>Editar Libro</h1>
        <p>Modifica los datos necesarios y guarda los cambios.</p>
      </header>

      <div className="editar-content-scroll">
        <div className="form-card-editar">
          <form onSubmit={handleSubmit}>
            <h2>Portada del Libro</h2>

            <label htmlFor="imagen-upload" className="image-upload-label">
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="image-preview" />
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

            <h2>Detalles del Libro</h2>

            <label>Título</label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
            />

            <label>Autor</label>
            <input
              type="text"
              value={autor}
              onChange={(e) => setAutor(e.target.value)}
            />

            <label>Materia (no editable)</label>
            <input type="text" value={libro.materia} disabled />

            <label>Estado</label>
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value as EstadoLibro)}
            >
              <option value="Nuevo">Nuevo</option>
              <option value="Usado">Usado</option>
              <option value="Deteriorado">Deteriorado</option>
              <option value="Otro">Otro</option>
            </select>

            <label>Descripción</label>
            <input
              type="text"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />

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

            <button type="submit" disabled={loading} className="save-btn">
              {loading ? "Guardando..." : "Guardar Cambios"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditarLibro;