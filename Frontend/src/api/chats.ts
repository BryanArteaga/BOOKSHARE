import { apiFetch, API_URL } from "./client";

export async function getMyChats() {
  return apiFetch(`/chat`);
}

export async function getChatById(id: string) {
  return apiFetch(`/chat/${id}`);
}

export async function createChat(otherUserId: string) {
  return apiFetch(`/chat`, {
    method: "POST",
    body: JSON.stringify({ otherUserId }),
  });
}

export async function sendChatMessage(chatId: string, formData: FormData) {
  return fetch(`${API_URL}/chat/${chatId}/mensajes`, {
    method: "POST",
    body: formData,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  }).then((res) => res.json());
}
