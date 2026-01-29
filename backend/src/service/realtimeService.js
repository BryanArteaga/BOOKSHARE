import { supabaseRealtime } from "../config/realtimeClient.js";
import logger from "../utils/logger.js";

export const iniciarRealtime = () => {
  logger.info("Iniciando sistema de Realtime para mensajes y notificaciones");

  const canal = supabaseRealtime.channel("realtime_general", {
    config: {
      broadcast: { self: false }
    }
  });

  canal.on("broadcast", { event: "nuevo-mensaje" }, (payload) => {
    logger.debug("Broadcast recibido (nuevo mensaje)", { 
      eventId: payload?.id || 'unknown',
      sender: payload?.sender || 'unknown'
    });
  });

  canal.on("broadcast", { event: "nueva-notificacion" }, (payload) => {
    logger.debug("Broadcast recibido (nueva notificación)", { 
      type: payload?.type || 'unknown',
      userId: payload?.userId || 'unknown'
    });
  });

  canal.subscribe((status) => {
    logger.info("Estado del canal realtime", { status });
  });

  return canal;
};