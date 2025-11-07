import express from "express";
import {
  guardarTokenFCM,
  enviarNotificacion,
  obtenerNotificaciones,
} from "../controllers/notificationController.js";

const router = express.Router();

router.post("/:id_usuario/fcm", guardarTokenFCM);
router.post("/enviar", enviarNotificacion);
router.get("/:id_usuario", obtenerNotificaciones);

export default router;
