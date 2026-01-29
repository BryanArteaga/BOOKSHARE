import express from 'express';
import { register, login, cambiarPassword, nuevaPassword, actualizarEmail } from '../controllers/authController.js';
import { validateRequest, registerSchema, loginSchema, changePasswordSchema } from '../middlewares/validationMiddleware.js';

const router = express.Router();

router.post('/register', validateRequest(registerSchema), register);
router.post('/login', validateRequest(loginSchema), login);
router.put("/actualizar-email", actualizarEmail);
router.post("/cambiar-password", validateRequest(changePasswordSchema), cambiarPassword);
router.post("/actualizar-password", nuevaPassword);

export default router;
