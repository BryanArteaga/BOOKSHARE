import Joi from 'joi';

export const libroSchema = Joi.object({
    titulo: Joi.string()
        .min(2)
        .max(100)
        .required(),

    autor: Joi.string()
        .min(2)
        .max(100)
        .required(),

    materia: Joi.string()
        .max(100)
        .required(),

    estado: Joi.string()
        .valid('Nuevo', 'Usado', 'Deteriorado', 'Otro')
        .required(),

    descripcion: Joi.string()
        .max(500)
        .required(),

    foto: Joi.alternatives()
        .try(Joi.any(), 
        Joi.string())
        .required(),

    disponible: Joi.boolean()
        .default(true),

    fecha_publicacion: Joi.date().default(() => {
    return new Date();
    }),

    id_usuario: Joi.string()
        .uuid()
        .required()
});
