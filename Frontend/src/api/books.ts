import { apiFetch, API_URL } from "./client";

export async function createBook(formData: FormData) {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("No hay sesión activa.");

  const res = await fetch(`${API_URL}/api/libros`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al publicar libro.");

  return data;
}

export async function getMyBooks(userId: string) {
  return apiFetch(`/api/libros?id_usuario=${userId}`);
}

export async function getBookById(id: string) {
  return apiFetch(`/api/libros/${id}`, 
    { method: "GET" });
}

export async function updateBook(id: string, formData: FormData) {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("No hay sesión activa.");

  const res = await fetch(`${API_URL}/api/libros/${id}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al actualizar libro.");
  return data;
}

export async function deleteBook(id: string) {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("No hay sesión activa.");

  const res = await fetch(`${API_URL}/api/libros/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error al eliminar libro.");
  return data;
}