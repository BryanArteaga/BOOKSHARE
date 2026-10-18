import admin from "firebase-admin";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { supabaseAdmin } from "../config/supabaseAdmin.js";
import { supabaseRealtime } from "../config/realtimeClient.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Carga las credenciales de Firebase Admin sin exponerlas en el repositorio.
 *
 * Orden de búsqueda (el primero que exista gana):
 *   1. FIREBASE_SERVICE_ACCOUNT        -> JSON crudo (o su ruta absoluta/relativa)
 *   2. FIREBASE_SERVICE_ACCOUNT_PATH   -> ruta al archivo .json
 *   3. backend/src/config/serviceAccount.json  -> archivo local ignorado por git
 *
 * Si ninguna existe, el servicio queda deshabilitado y `sendPushNotification`
 * falla con un error controlado en lugar de romper el arranque del servidor
 * (es lo que permite correr los tests y el CI sin secretos).
 */
const loadServiceAccount = () => {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (raw) {
    const trimmed = raw.trim();
    if (trimmed.startsWith("{")) {
      try {
        return JSON.parse(trimmed);
      } catch {
        console.warn("[firebase] FIREBASE_SERVICE_ACCOUNT no es un JSON válido.");
        return null;
      }
    }
    return readAccountFile(trimmed);
  }

  if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    return readAccountFile(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
  }

  return readAccountFile(path.join(__dirname, "../config/serviceAccount.json"));
};

const readAccountFile = (filePath) => {
  try {
    const resolved = path.isAbsolute(filePath) ? filePath : path.resolve(filePath);
    return JSON.parse(fs.readFileSync(resolved, "utf8"));
  } catch {
    return null;
  }
};

const serviceAccount = loadServiceAccount();

if (serviceAccount && !admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const messaging = admin.apps.length ? admin.messaging() : null;

export const sendPushNotification = async (id_usuario, titulo, cuerpo, data = {}) => {
  try {
    if (!messaging) {
      throw new Error(
        "Notificaciones push deshabilitadas: falta configurar FIREBASE_SERVICE_ACCOUNT."
      );
    }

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

    const response = await messaging.send(mensaje).catch(e => {
      console.error("Error Push FCM:", e);
      throw e;
    });

    await supabaseAdmin.from("notificacion").insert([
      { id_usuario, tipo: data.tipo || "sistema", titulo, cuerpo },
    ]).catch(e => {
      console.warn("No se pudo guardar la noti en BD:", e.message);
    });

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