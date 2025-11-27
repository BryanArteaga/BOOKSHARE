import admin from "firebase-admin";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { supabaseAdmin } from "../config/supabaseAdmin.js";
import { supabaseRealtime } from "../config/realtimeClient.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serviceAccountPath = path.join(__dirname, "../config/bookshare-4b131-3492bcf844c2.json");
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const messaging = admin.messaging();

// ENVÍA PUSH + GUARDA EN TABLA + BROADCAST
export const sendPushNotification = async (id_usuario, titulo, cuerpo, data = {}) => {
  try {
    // Busca el token de destino
    const { data: userData, error: userError } = await supabaseAdmin
      .from("usuario")
      .select("fcm_token")
      .eq("id_usuario", id_usuario)
      .single();

    if (userError || !userData?.fcm_token) {
      throw new Error("El usuario no tiene token FCM registrado.");
    }

    const mensaje = {
      token: userData.fcm_token,
      data: {
        title: titulo,
        body: cuerpo,
        tipo: data.tipo || "sistema",
        extra: data.extra ? String(data.extra) : "",
      },
    };

    // ENVÍA PUSH
    const response = await messaging.send(mensaje).catch(e => {
      console.error("Error Push FCM:", e);
      throw e;
    });

    // GUARDA NOTIFICACION EN BD (NO bloquea si falla)
    await supabaseAdmin.from("notificacion").insert([
      { id_usuario, tipo: data.tipo || "sistema", titulo, cuerpo },
    ]).catch(e => {
      console.warn("No se pudo guardar la noti en BD:", e.message);
    });


    // BROADCAST realtime para el frontend
    supabaseRealtime
      .channel("realtime_general")
      .send({
        type: "broadcast",
        event: "nueva-notificacion",
        payload: { id_usuario, titulo, cuerpo, tipo: data.tipo, extra: data.extra },
      });

    return response;
  } catch (error) {
    console.error("Error enviando notificación:", error.message);
    throw error;
  }
};