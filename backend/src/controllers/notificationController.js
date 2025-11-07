import { sendPushNotification } from "../service/notificationService.js";
import supabase from "../config/db.js";

// Guardar token FCM de usuario
export const guardarTokenFCM = async (req, res) => {
  try {
    const { id_usuario } = req.params;
    const { token } = req.body;

    if (!token) return res.status(400).json({ error: "Token FCM requerido." });

    const { error } = await supabase
      .from("usuario")
      .update({ fcm_token: token })
      .eq("id_usuario", id_usuario);

    if (error) throw error;
    res.json({ message: "Token FCM guardado correctamente." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Enviar notificación a usuario
export const enviarNotificacion = async (req, res) => {
  try {
    const { id_usuario, titulo, cuerpo, tipo } = req.body;
    const response = await sendPushNotification(id_usuario, titulo, cuerpo, { tipo });
    res.json({ message: "Notificación enviada", response });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener notificaciones del usuario
export const obtenerNotificaciones = async (req, res) => {
  try {
    const { id_usuario } = req.params;
    const { data, error } = await supabase
      .from("notificacion")
      .select("*")
      .eq("id_usuario", id_usuario)
      .order("fecha", { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
