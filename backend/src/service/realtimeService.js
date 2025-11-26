import { supabaseRealtime } from "../config/realtimeClient.js";

export const iniciarRealtime = () => {
  console.log("Iniciando Realtime de mensajes y notificaciones...");

  const canal = supabaseRealtime.channel("realtime_general");

  canal.on("postgres_changes",
    { event: "INSERT", schema: "public", table: "mensaje" },
    (payload) => {
      const mensaje = payload.new;
      console.log("Mensaje recibido:", mensaje);

      canal.send({
        type: "broadcast",
        event: "nuevo-mensaje",
        payload: mensaje
      });
    }
  );

  canal.on("postgres_changes",
    { event: "INSERT", schema: "public", table: "notificacion" },
    (payload) => {
      const noti = payload.new;
      console.log("Notificación recibida:", noti);

      canal.send({
        type: "broadcast",
        event: "nueva-notificacion",
        payload: noti
      });
    }
  );

  canal.subscribe((status) =>
    console.log("Estado Realtime:", status)
  );

  return canal;
};
