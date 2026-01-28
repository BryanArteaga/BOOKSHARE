import { apiFetch } from "./client";

export interface MensajeNoLeido {
  chatId: string;
  count: number;
}

export interface Mensaje {
  id: string;
  senderId: string;
  text?: string;
  imageUrl?: string;
  created_at: string;
  leido?: boolean;
}

export async function getNoLeidosPorUsuario(idUsuario: string): Promise<MensajeNoLeido[]> {
  return apiFetch(`/api/mensaje/no-leidos/${idUsuario}`);
}

export async function marcarMensajesLeidos(idChat: string): Promise<{ message: string }> {
  return apiFetch(`/api/mensaje/marcar-leidos/${idChat}`, {
    method: "PUT",
  });
}

export async function getMensajesPorChat(idChat: string): Promise<Mensaje[]> {
  return apiFetch(`/api/mensaje/${idChat}`);
}