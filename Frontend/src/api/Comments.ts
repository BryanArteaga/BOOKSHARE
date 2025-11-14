import { apiFetch } from "./client";

export async function getComentariosLibro(idLibro: string) {
  return apiFetch(`/comentarios?id_libro=${idLibro}`);
}

export async function crearComentario(idLibro: string, contenido: string) {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("No hay sesión activa.");

  return apiFetch(`/comentarios`, {
    method: "POST",
    body: JSON.stringify({ id_libro: idLibro, contenido }),
  });
}

export async function likeComentario(idComentario: string) {
  return apiFetch(`/comentarios/${idComentario}/like`, {
    method: "POST",
  });
}

export async function dislikeComentario(idComentario: string) {
  return apiFetch(`/comentarios/${idComentario}/dislike`, {
    method: "POST",
  });
}

export async function editarComentario(idComentario: string, contenido: string) {
  return apiFetch(`/comentarios/${idComentario}`, {
    method: "PUT",
    body: JSON.stringify({ contenido }),
  });
}

export async function eliminarComentario(idComentario: string) {
  return apiFetch(`/comentarios/${idComentario}`, {
    method: "DELETE",
  });
}
