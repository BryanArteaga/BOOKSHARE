import { apiFetch, API_URL } from "./client";

export async function getMyChats() {
  return apiFetch(`/api/chat`);
}

export async function getChatById(id: string) {
  return apiFetch(`/api/chat/${id}`);
}

export async function createChat(otherUserId: string) {
  return apiFetch(`/api/chat`, {
    method: "POST",
    body: JSON.stringify({ otherUserId }),
  });
}

export async function getChatEntreUsuarios(u1: string, u2: string) {
  return apiFetch(`/api/chat/buscar?u1=${u1}&u2=${u2}`);
}

export async function sendChatMessage(chatId: string, payload: FormData | { texto?: string } | string) {
  // Si es FormData (imagen + texto)
  if (payload instanceof FormData) {
    const res = await fetch(`${API_URL}/api/mensaje/chat/${chatId}/mensajes`, {
      method: "POST",
      body: payload,
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        // NO Content-Type: lo añade el navegador automáticamente
      },
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(txt || `Error ${res.status}`);
    }
    return res.json();
  }

  // Si es texto simple (o un objeto con texto)
  const contenido = typeof payload === "string" ? payload : payload?.texto;
  return apiFetch(`/api/mensaje/chat/${chatId}/mensajes`, {
    method: "POST",
    body: JSON.stringify({ contenido }),
  });
}

export async function enviarPropuesta(
  chatId: string, 
  tipoPropuesta: 'intercambio' | 'prestamo',
  idIntercambio: string
) {
  return apiFetch(`/api/mensaje/chat/${chatId}/propuesta`, {
    method: "POST",
    body: JSON.stringify({ 
      tipo_propuesta: tipoPropuesta,
      id_intercambio: idIntercambio
    }),
  });
}

export async function responderPropuesta(
  idMensaje: string,
  respuesta: 'aceptada' | 'rechazada'
) {
  return apiFetch(`/api/mensaje/mensaje/${idMensaje}/responder`, {
    method: "POST",
    body: JSON.stringify({ respuesta }),
  });
}