import express from 'express';
import { register, login, cambiarPassword, nuevaPassword, actualizarEmail } from '../controllers/authController.js';
import { validateBody } from '../middlewares/validateBody.js';
import { registerSchema } from '../schemas/authSchema.js';

const router = express.Router();

router.post('/register', validateBody(registerSchema),register);
router.post('/login', login);
router.put("/actualizar-email", actualizarEmail);
router.post("/cambiar-password", cambiarPassword);
router.post("/actualizar-password", nuevaPassword);

export default router;
