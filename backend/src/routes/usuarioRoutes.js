import express from "express";
import {
  obtenerUsuarioId,
  actualizarUsuario,
  eliminarUsuario,
} from "../controllers/usuarioController.js";

const router = express.Router();

router.get("/:id", obtenerUsuarioId);
router.put("/:id", actualizarUsuario);
router.delete("/:id", eliminarUsuario);

export default router;
