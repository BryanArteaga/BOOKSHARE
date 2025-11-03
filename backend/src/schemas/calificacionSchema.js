import Joi from 'joi';

export const calificacionSchema = Joi.object({
  puntaje: Joi.number()
    .min(0)
    .max(5)
    .required(),
  comentario: Joi.string()
    .min(2)
    .max(500)
    .required(),
  fecha: Joi.date().default(() => {
    return new Date();
  }),    
  id_intercambio: Joi.string()
    .guid({ version: 'uuidv4' })
    .required(),
  id_usuario_calificado: Joi.string()
    .guid({ version: 'uuidv4' })
    .required(),
  id_usuario_calificador: Joi.string()
    .guid({ version: 'uuidv4' })
    .required()
});
