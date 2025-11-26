import express from "express";
import {
  guardarTokenFCM,
  enviarNotificacion,
  obtenerNotificaciones,
} from "../controllers/notificationController.js";
import { verifySupabaseToken } from '../middlewares/authMiddleware.js'

const router = express.Router();

router.post("/:id_usuario/fcm", verifySupabaseToken, guardarTokenFCM);
router.post("/enviar", verifySupabaseToken, enviarNotificacion);
router.get("/:id_usuario", verifySupabaseToken, obtenerNotificaciones);

export default router;
