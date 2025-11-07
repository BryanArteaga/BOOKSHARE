import admin from "firebase-admin";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serviceAccountPath = path.join(__dirname, "bookshare-4b131-3492bcf844c2.json");
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const messaging = admin.messaging();

//Función para enviar notificaciones push
export const sendPushNotification = async (token, title, body, data = {}) => {
  try {
    const message = {
      token,
      notification: { title, body },
      data,
    };
    const response = await messaging.send(message);
    console.log("Notificación enviada:", response);
    return response;
  } catch (error) {
    console.error("Error al enviar notificación:", error);
    throw error;
  }
};
