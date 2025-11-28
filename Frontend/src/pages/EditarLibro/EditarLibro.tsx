"use client"

import type React from "react"
import { useCallback, useEffect, useState } from "react"
import "./EditarLibro.css"
import { getBookById, updateBook } from "../../api/books.ts"
import { useParams, useNavigate } from "react-router-dom"
import Modal from "../../components/Modal/modal"
import { useUnsavedChangesStore } from "../../store/useUnsavedChangesStore.ts"
import PantallaDeCarga from "../../components/PantallaCarga/PantallaDeCarga.tsx"

type EstadoLibro = "Nuevo" | "Usado" | "Deteriorado"

interface Libro {
  id_libro: number
  titulo: string
  autor: string
  materia: string
  estado: EstadoLibro
  descripcion: string
  imagen_url: string
  disponible: boolean
}

const EditarLibro: React.FC = () => {
  const { id: bookId } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const setHasChangesGlobal = useUnsavedChangesStore((s) => s.setHasChanges)
  const resetStore = useUnsavedChangesStore((s) => s.reset)

  const [libroOriginal, setLibroOriginal] = useState<Libro | null>(null)

  const [titulo, setTitulo] = useState("")
  const [autor, setAutor] = useState("")
  const [estado, setEstado] = useState<EstadoLibro>("Nuevo")
  const [descripcion, setDescripcion] = useState("")
  const [materia, setMateria] = useState("")
  const [estadoDisponibilidad, setEstadoDisponibilidad] = useState<boolean>(true)

  const [imagenNueva, setImagenNueva] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const [loading, setLoading] = useState(false)

  const [showConfirmSave, setShowConfirmSave] = useState(false)
  const [popupMessage, setPopupMessage] = useState("")

  const [confirmLeaveModal, setConfirmLeaveModal] = useState(false)
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null)

  useEffect(() => {
    const fetchLibro = async () => {
      const data = await getBookById(String(bookId))

      setLibroOriginal(data)
      setTitulo(data.titulo)
      setAutor(data.autor)
      setEstado(data.estado)
      setDescripcion(data.descripcion)
      setMateria(data.materia)
      setPreviewUrl(data.imagen_url)
      setEstadoDisponibilidad(Boolean(data.disponible))
    }

    fetchLibro()
  }, [bookId])

  const hasChanges = useCallback(() => {
    if (!libroOriginal) return false

    return (
      titulo !== libroOriginal.titulo ||
      autor !== libroOriginal.autor ||
      estado !== libroOriginal.estado ||
      descripcion !== libroOriginal.descripcion ||
      materia !== libroOriginal.materia ||
      estadoDisponibilidad !== libroOriginal.disponible ||
      imagenNueva !== null
    )
  }, [libroOriginal, titulo, autor, estado, descripcion, materia, estadoDisponibilidad, imagenNueva])

  useEffect(() => {
    if (!libroOriginal) return
    setHasChangesGlobal(hasChanges())
  }, [libroOriginal, hasChanges, setHasChangesGlobal])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return

    const file = e.target.files[0]
    setImagenNueva(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleCancel = () => {
    if (!hasChanges()) {
      resetStore()
      navigate("/mis-libros", { replace: true })
      return
    }

    setPendingNavigation("/mis-libros")
    setConfirmLeaveModal(true)
  }

  const confirmLeave = () => {
    resetStore()
    navigate(pendingNavigation || "/home", { replace: true })
  }

  const cancelLeave = () => {
    setPendingNavigation(null)
    setConfirmLeaveModal(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setShowConfirmSave(true)
  }

  const confirmSave = async () => {
    setShowConfirmSave(false)
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append("titulo", titulo)
      formData.append("autor", autor)
      formData.append("materia", materia)
      formData.append("estado", estado)
      formData.append("descripcion", descripcion)
      formData.append(
  "estado_disponibilidad",
  estadoDisponibilidad ? "disponible" : "no_disponible")
      if (imagenNueva) formData.append("foto", imagenNueva)

      await updateBook(String(bookId), formData)

      resetStore()
      setPopupMessage("Cambios guardados correctamente.")

      setTimeout(() => {
        navigate("/mis-libros", { replace: true })
      }, 900)
    } catch {
      setPopupMessage("Error al actualizar el libro.")
      setTimeout(() => navigate("/mis-libros"), 1200)
    } finally {
      setLoading(false)
    }
  }

  if (!libroOriginal) return <p>Cargando...</p>

  return (
    <div className="publicar-page-container">
      {loading && <PantallaDeCarga />}
      <header className="publicar-header">
        <h1>Editar Libro</h1>
        <p>Modifica los datos necesarios y guarda los cambios.</p>
      </header>

      <div className="publicar-content-scroll">
        <div className="form-card-publicar">
          <form onSubmit={handleSubmit}>
            <h2>Portada del Libro</h2>
            <label htmlFor="imagen-upload" className="image-upload-label">
              {previewUrl ? (
                <img src={previewUrl || "/placeholder.svg"} alt="Vista previa" className="image-preview" />
              ) : (
                <span>Haz clic para subir una imagen</span>
              )}
            </label>

            <input type="file" id="imagen-upload" accept="image/png, image/jpeg" onChange={handleImageChange} />

            <h2>Detalles</h2>

            <label>Título</label>
            <input value={titulo} onChange={(e) => setTitulo(e.target.value)} />

            <label>Autor</label>
            <input value={autor} onChange={(e) => setAutor(e.target.value)} />

            <label>Materia</label>
            <input value={materia} onChange={(e) => setMateria(e.target.value)} />

            <label>Estado Físico</label>
            <select value={estado} onChange={(e) => setEstado(e.target.value as EstadoLibro)}>
              <option value="Nuevo">Nuevo</option>
              <option value="Usado">Usado</option>
              <option value="Deteriorado">Deteriorado</option>
            </select>

<label>Estado de Disponibilidad</label>
<select
  value={estadoDisponibilidad ? "disponible" : "no_disponible"}
  onChange={(e) => setEstadoDisponibilidad(e.target.value === "disponible")}
>
  <option value="disponible">Disponible</option>
  <option value="no_disponible">No disponible</option>
</select>


            <label>Descripción</label>
            <input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />

            <div className="form-actions">
              <button className="save-btn" type="submit" disabled={loading}>
                {loading ? "Guardando..." : "Guardar Cambios"}
              </button>

              <button type="button" className="cancel-edit-btn" onClick={handleCancel}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>

      {confirmLeaveModal && (
        <Modal
          title="Cambios sin guardar"
          message="Has realizado cambios. ¿Deseas salir sin guardar?"
          confirmText="Descartar"
          cancelText="Seguir editando"
          onConfirm={confirmLeave}
          onCancel={cancelLeave}
        />
      )}

      {showConfirmSave && (
        <Modal
          title="¿Guardar cambios?"
          message="Se actualizará la información del libro."
          confirmText="Guardar"
          cancelText="Cancelar"
          onConfirm={confirmSave}
          onCancel={() => setShowConfirmSave(false)}
        />
      )}

      {popupMessage && <Modal title="Información" message={popupMessage} type="success" />}
    </div>
  )
}

export default EditarLibro
