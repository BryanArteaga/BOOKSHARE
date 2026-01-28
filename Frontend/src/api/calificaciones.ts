import { apiFetch } from "./client";

export interface ComentarioAPI {
  id_calificacion?: string;
  id?: string;
  comentario?: string;
  puntaje?: number;
  fecha?: string;
  usuario_nombre?: string;
  id_usuario_calificador?: string;
}

export interface CalificacionUsuario {
  id_calificacion: string;
  puntaje: number;
  comentario: string;
  fecha: string;
  calificador: {
    id_usuario: string;
    nombre: string;
    apellido: string;
    universidad: string;
  };
  intercambio: {
    tipo_transaccion: string;
    fecha_solicitud: string;
    libro: {
      titulo: string;
      autor: string;
      foto_url: string;
    };
  };
}

export interface EstadisticasCalificaciones {
  total: number;
  promedio: number;
  distribucion: {
    cinco: number;
    cuatro: number;
    tres: number;
    dos: number;
    uno: number;
  };
}

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function mapToComentario(item: ComentarioAPI) {
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const myId = storedUser.id_usuario || storedUser.id;

  return {
    id: item.id_calificacion || item.id,
    usuario_nombre: item.usuario_nombre || "Usuario",
    contenido: item.comentario || "",
    fecha: item.fecha || new Date().toISOString(),
    likes: 0,
    dislikes: 0,
    userReaction: null as "like" | "dislike" | null,
    es_mio: item.id_usuario_calificador
      ? item.id_usuario_calificador === myId
      : false,
    puntaje: item.puntaje || 0,
  };
}

export async function getCalificacionesLibro(idLibro: string) {
  const data = await apiFetch(`/api/calificacion?id_libro=${idLibro}`);
  if (!Array.isArray(data)) return [];
  return data.map(mapToComentario);
}

export async function crearCalificacion(
  _idLibro: string,
  contenido: string,
  puntaje?: number,
  idUsuarioCalificado?: string
) {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("No hay sesión activa.");

  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = storedUser.id_usuario || storedUser.id;

  if (idUsuarioCalificado) {
    try {
      const intercambios = await apiFetch(
        `/api/intercambio/por-usuarios?usuario1=${userId}&usuario2=${idUsuarioCalificado}`
      );

      if (!Array.isArray(intercambios) || intercambios.length === 0) {
        throw new Error(
          "No tienes un intercambio completado con este usuario."
        );
      }

      const intercambio = intercambios[0];
      if (!intercambio.id_intercambio) {
        throw new Error("No se encontró ID de intercambio válido.");
      }

      return apiFetch(`/api/calificacion`, {
        method: "POST",
        body: JSON.stringify({
          comentario: contenido,
          puntaje: puntaje || 0,
          fecha: new Date().toISOString(),
          id_intercambio: intercambio.id_intercambio,
          id_usuario_calificado: idUsuarioCalificado,
          id_usuario_calificador: userId,
        }),
      });
    } catch (e) {
      const err = e as unknown as { message?: string };
      throw new Error(
        err.message || "No puedes comentar sin un intercambio previo."
      );
    }
  }

  const validUUID = generateUUID();
  return apiFetch(`/api/calificacion`, {
    method: "POST",
    body: JSON.stringify({
      comentario: contenido,
      puntaje: puntaje || 0,
      fecha: new Date().toISOString(),
      id_intercambio: validUUID,
      id_usuario_calificado: validUUID,
      id_usuario_calificador: userId || validUUID,
    }),
  });
}

export async function validarCalificacion(
  idIntercambio: string,
  idUsuarioCalificado: string
) {
  return apiFetch(`/api/calificacion/validar`, {
    method: "POST",
    body: JSON.stringify({
      id_intercambio: idIntercambio,
      id_usuario_calificado: idUsuarioCalificado,
    }),
  });
}

export async function getCalificacionesUsuario(idUsuario: string): Promise<{
  calificaciones: CalificacionUsuario[];
  estadisticas: EstadisticasCalificaciones;
}> {
  return apiFetch(`/api/calificacion/usuario/${idUsuario}`);
}

export async function crearCalificacionIntercambio(payload: {
  id_intercambio: string;
  id_usuario_calificado: string;
  puntaje: number;
  comentario: string;
}) {
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = storedUser.id_usuario || storedUser.id;

  return apiFetch(`/api/calificacion`, {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      id_usuario_calificador: userId,
      fecha: new Date().toISOString(),
    }),
  });
}

export async function editarCalificacion(id: string, contenido: string) {
  return apiFetch(`/api/calificacion/${id}`, {
    method: "PUT",
    body: JSON.stringify({ comentario: contenido }),
  });
}

export async function eliminarCalificacion(id: string) {
  return apiFetch(`/api/calificacion/${id}`, {
    method: "DELETE",
  });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function likeCalificacion(_?: string) {
  return Promise.resolve();
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function dislikeCalificacion(_?: string) {
  return Promise.resolve();
}
