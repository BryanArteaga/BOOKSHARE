import { supabaseRealtime } from "../config/realtimeClient.js";

export const iniciarRealtime = () => {
  console.log("Iniciando Realtime de mensajes y notificaciones...");

  const canal = supabaseRealtime.channel("realtime_general", {
    config: {
      broadcast: { self: false }
    }
  });

  // Broadcast de mensajes
  canal.on("broadcast", { event: "nuevo-mensaje" }, (payload) => {
    console.log("Broadcast recibido (mensaje):", payload);
  });

  // Broadcast de notificaciones
  canal.on("broadcast", { event: "nueva-notificacion" }, (payload) => {
    console.log("Broadcast recibido (notificacion):", payload);
  });

  canal.subscribe((status) => {
    console.log("Estado canal:", status);
  });

  return canal;
};