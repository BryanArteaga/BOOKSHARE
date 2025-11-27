import { apiFetch } from "./client";

export async function getSolicitudesEnviadas(userId: string) {
  return apiFetch(`/intercambio/enviadas?usuario=${userId}`);
}

export async function getSolicitudesRecibidas(userId: string) {
  return apiFetch(`/intercambio/recibidas?usuario=${userId}`);
}

export async function cancelarSolicitud(id_intercambio: string) {
  return apiFetch(`/intercambio/${id_intercambio}/cancelar`, {
    method: "POST"
  });
}

export async function actualizarEstadoSolicitud(id_intercambio: string, nuevoEstado: "aceptada"|"rechazada") {
  return apiFetch(`/intercambio/${id_intercambio}`, {
    method: "PUT",
    body: JSON.stringify({ estado: nuevoEstado })
  });
}

export async function crearSolicitudIntercambio(payload: {
  id_usuario_solicitante: string,
  id_usuario_duenio: string,
  id_libro: string,
  comentario_final?: string,
}) {
  return apiFetch("/intercambio", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}