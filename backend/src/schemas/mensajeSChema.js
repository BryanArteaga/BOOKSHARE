import Joi from 'joi';

export const mensajeSchema = Joi.object({
  id_chat: Joi.string()
    .uuid()
    .required(),
  id_usuario: Joi.string()
    .uuid()
    .required(),
  contenido: Joi.string()
    .max(700)
    .required(),
  leido: Joi.boolean()
  .default(false)
});
