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

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Registrar un nuevo usuario
 *     tags: [Autenticación]
 *
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     tags: [Autenticación]
 *
 * /api/auth/actualizar-email:
 *   put:
 *     summary: Actualizar el email del usuario
 *     tags: [Autenticación]
 *
 * /api/auth/cambiar-password:
 *   post:
 *     summary: Cambiar la contraseña actual
 *     tags: [Autenticación]
 *
 * /api/auth/actualizar-password:
 *   post:
 *     summary: Establecer una nueva contraseña
 *     tags: [Autenticación]
 */
