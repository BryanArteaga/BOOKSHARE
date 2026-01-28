import { apiFetch } from "./client";

export async function getSolicitudesEnviadas(userId: string) {
  return apiFetch(`/api/intercambio/enviadas?usuario=${userId}`);
}

export async function getSolicitudesRecibidas(userId: string) {
  return apiFetch(`/api/intercambio/recibidas?usuario=${userId}`);
}

export async function cancelarSolicitud(id_intercambio: string) {
  return apiFetch(`/api/intercambio/${id_intercambio}/cancelar`, {
    method: "POST"
  });
}

export async function actualizarEstadoSolicitud(id_intercambio: string, nuevoEstado: "aceptada"|"rechazada") {
  return apiFetch(`/api/intercambio/${id_intercambio}`, {
    method: "PUT",
    body: JSON.stringify({ estado: nuevoEstado })
  });
}

// api/intercambio.ts

export async function completarIntercambio(id_intercambio: string) {
  return apiFetch(`/api/intercambio/${id_intercambio}/completar`, {
    method: "POST"
  });
}

export async function devolverPrestamo(id_intercambio: string) {
  return apiFetch(`/api/intercambio/${id_intercambio}/devolver`, {
    method: "POST"
  });
}

export async function crearSolicitudIntercambio(payload: {
  id_usuario_solicitante: string,
  id_usuario_duenio: string,
  id_libro: string,
  comentario_final?: string,
  tipo_transaccion?: 'prestamo' | 'intercambio' // 👈 NUEVO
}) {
  return apiFetch("/api/intercambio", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getIntercambiosCompletados(userId: string) {
  return apiFetch(`/api/intercambio/completados/${userId}`);
}

export async function verificarPuedeCalificar(idIntercambio: string) {
  return apiFetch(`/api/intercambio/${idIntercambio}/puede-calificar`);
}

export async function getIntercambioPorUsuarios(usuario1: string, usuario2: string) {
  return apiFetch(`/api/intercambio/por-usuarios?usuario1=${usuario1}&usuario2=${usuario2}`);
}