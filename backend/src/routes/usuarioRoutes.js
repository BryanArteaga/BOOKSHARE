import express from "express";
import {
  obtenerUsuarioId,
  actualizarUsuario,
  eliminarUsuario,
} from "../controllers/usuarioController.js";
import { verifySupabaseToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/:id", verifySupabaseToken, obtenerUsuarioId);
router.put("/:id", verifySupabaseToken, actualizarUsuario);
router.delete("/:id", verifySupabaseToken, eliminarUsuario);

export default router;
