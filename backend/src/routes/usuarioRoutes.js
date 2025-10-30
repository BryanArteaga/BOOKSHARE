import express from 'express';
import {
  obtenerUsuarios,
  crearUsuario,
  obtenerUsuarioId,
  actualizarUsuario,
  eliminarUsuario
} from '../controllers/usuarioController.js';

const router = express.Router();

router.get('/', obtenerUsuarios);
router.post('/', crearUsuario);
router.get('/:id', obtenerUsuarioId);
router.put('/:id', actualizarUsuario);
router.delete('/:id', eliminarUsuario);

export default router;
