import Joi from 'joi';
import logger from '../utils/logger.js';

/**
 * Validar request según schema de Joi
 */
export const validateRequest = (schema) => {
  return async (req, res, next) => {
    try {
      // Validar el body del request
      const { value, error } = schema.validate(req.body, {
        abortEarly: false, // Retornar todos los errores
        stripUnknown: true, // Remover propiedades desconocidas
        convert: true // Convertir tipos si es posible
      });

      if (error) {
        const details = error.details.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          type: err.type
        }));
        
        logger.warn('Validación de input falló', {
          endpoint: req.path,
          errors: details,
          ip: req.ip
        });

        return res.status(400).json({
          error: 'Validación de datos fallida',
          details
        });
      }

      // Reemplazar body con valores validados
      req.body = value;
      next();
    } catch (err) {
      logger.error('Error en validación de request', {}, err);
      res.status(500).json({ error: 'Error en validación del servidor' });
    }
  };
};

/**
 * Schema para registro de usuario
 */
export const registerSchema = Joi.object({
  email: Joi.string()
    .email({ minDomainSegments: 2, tlds: { allow: ['com', 'co', 'edu', 'org'] } })
    .required()
    .messages({
      'string.email': 'Email inválido',
      'any.required': 'Email es obligatorio'
    }),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required()
    .messages({
      'string.min': 'Contraseña debe tener al menos 8 caracteres',
      'string.pattern.base': 'Contraseña debe incluir mayúsculas, minúsculas y números',
      'any.required': 'Contraseña es obligatoria'
    }),
  nombre: Joi.string()
    .min(2)
    .max(50)
    .trim()
    .required()
    .messages({
      'string.min': 'Nombre debe tener al menos 2 caracteres',
      'any.required': 'Nombre es obligatorio'
    }),
  apellido: Joi.string()
    .min(2)
    .max(50)
    .trim()
    .required()
    .messages({
      'any.required': 'Apellido es obligatorio'
    }),
  universidad: Joi.string()
    .min(2)
    .max(100)
    .trim()
    .required(),
  carrera: Joi.string()
    .min(2)
    .max(100)
    .trim()
    .required()
});

/**
 * Schema para login
 */
export const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Email inválido',
      'any.required': 'Email es obligatorio'
    }),
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Contraseña es obligatoria'
    })
});

/**
 * Schema para cambio de contraseña
 */
export const changePasswordSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
});

/**
 * Schema para crear libro
 */
export const createBookSchema = Joi.object({
  titulo: Joi.string()
    .min(2)
    .max(200)
    .trim()
    .required(),
  autor: Joi.string()
    .min(2)
    .max(100)
    .trim()
    .required(),
  genero: Joi.string()
    .min(2)
    .max(50)
    .trim()
    .required(),
  año_publicacion: Joi.number()
    .integer()
    .min(1000)
    .max(new Date().getFullYear()),
  condicion: Joi.string()
    .valid('excelente', 'buena', 'aceptable')
    .required(),
  descripcion: Joi.string()
    .max(1000)
    .trim(),
  imagen_url: Joi.string()
    .uri()
    .optional(),
  disponible: Joi.boolean()
    .default(true)
});

/**
 * Schema para crear chat
 */
export const createChatSchema = Joi.object({
  id_usuario_1: Joi.string().uuid().optional(),
  id_usuario_2: Joi.string().uuid().optional(),
  otherUserId: Joi.string().uuid().optional()
});

/**
 * Schema para enviar mensaje
 */
export const sendMessageSchema = Joi.object({
  id_chat: Joi.string().uuid().required(),
  contenido: Joi.string()
    .min(1)
    .max(5000)
    .trim()
    .required(),
  id_usuario: Joi.string().uuid().required()
});

/**
 * Schema para crear solicitud de intercambio
 */
export const createExchangeSchema = Joi.object({
  id_usuario_solicitante: Joi.string().uuid().required(),
  id_usuario_duenio: Joi.string().uuid().required(),
  id_libro: Joi.string().uuid().required(),
  comentario_final: Joi.string()
    .max(500)
    .trim()
    .optional()
});

/**
 * Schema para crear calificación
 */
export const createRatingSchema = Joi.object({
  id_usuario_calificado: Joi.string().uuid().required(),
  id_usuario_calificador: Joi.string().uuid().required(),
  puntuacion: Joi.number()
    .integer()
    .min(1)
    .max(5)
    .required(),
  comentario: Joi.string()
    .max(500)
    .trim()
    .optional()
});

export default validateRequest;
