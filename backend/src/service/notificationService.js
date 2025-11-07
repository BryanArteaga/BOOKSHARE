import admin from "firebase-admin";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import supabase from "../config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

//Cargar el archivo JSON manualmente con fs (más seguro y compatible)
const serviceAccountPath = path.join(__dirname, "../config/bookshare-4b131-3492bcf844c2.json");
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const messaging = admin.messaging();

// Función para enviar notificación push a un usuario específico
export const sendPushNotification = async (id_usuario, titulo, cuerpo, data = {}) => {
  try {
    // Buscar token FCM del usuario
    const { data: userData, error: userError } = await supabase
      .from("usuario")
      .select("fcm_token")
      .eq("id_usuario", id_usuario)
      .single();

    if (userError || !userData?.fcm_token) {
      throw new Error("El usuario no tiene token FCM registrado.");
    }

    const mensaje = {
      token: userData.fcm_token,
      notification: { title: titulo, body: cuerpo },
      data,
    };

    const response = await messaging.send(mensaje);

    // Guardar notificación en base de datos
    await supabase.from("notificacion").insert([
      { id_usuario, tipo: data.tipo || "sistema", titulo, cuerpo },
    ]);

    console.log("Notificación enviada:", response);
    return response;
  } catch (error) {
    console.error("Error enviando notificación:", error.message);
    throw error;
  }
};
