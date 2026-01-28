import { apiFetch } from "./client";

export interface Usuario {
  id_usuario: string;
  email?: string;
  nombre?: string;
  apellido?: string;
  universidad?: string;
  carrera?: string;
  reputacion?: number;
}


export async function getUserProfile(id: string) {  
  return apiFetch(`/api/usuarios/${id}`, {
    method: "GET",
  });
}

export async function getUserProfileConCalificaciones(id: string) {
  return apiFetch(`/api/usuarios/${id}/perfil-completo`, {
    method: "GET",
  });
}

export async function updateUserProfile(
  id: string,
  data: Partial<Usuario>
): Promise<{ usuario: Usuario }> {
  return apiFetch(`/api/usuarios/${id}`, {
    method: "PUT",  
    body: JSON.stringify(data),
  });
}
