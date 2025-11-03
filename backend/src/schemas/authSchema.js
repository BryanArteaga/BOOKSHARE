import Joi from 'joi';

export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  nombre: Joi.string().max(50).required(),
  apellido: Joi.string().max(50).required(),
  universidad: Joi.string().max(100).required(),
  carrera: Joi.string().max(100).required(),
});

