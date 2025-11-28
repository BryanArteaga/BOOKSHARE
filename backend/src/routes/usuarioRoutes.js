import express from "express";
import {
  obtenerUsuarioId,
  actualizarUsuario,
  eliminarUsuario,
  obtenerPerfilConCalificaciones
} from "../controllers/usuarioController.js";
import { verifySupabaseToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/:id", obtenerUsuarioId);
router.get("/:id/perfil-completo", obtenerPerfilConCalificaciones);
router.put("/:id", verifySupabaseToken, actualizarUsuario);
router.delete("/:id", verifySupabaseToken, eliminarUsuario);

export default router;
