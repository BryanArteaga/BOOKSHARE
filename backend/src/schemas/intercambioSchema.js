import Joi from 'joi';

export const intercambioSchema = Joi.object({
    id_usuario_solicitante: Joi.string()
        .uuid()
        .required(),
    id_usuario_duenio: Joi.string()
        .uuid()
        .required(),
    id_libro: Joi.string()
        .min(2)
        .max(100)
        .required(),
    comentario_final: Joi.string()
        .min(2)
        .max(500)
        .optional(),
    tipo_transaccion: Joi.string()
        .valid('prestamo', 'intercambio')
        .default('intercambio'),
    estado: Joi.string()
        .valid("pendiente", "aceptada", "rechazada", "completada", "devuelta")
        .default("pendiente"),
});