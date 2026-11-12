const Joi = require('joi');
const { objectId } = require('./ruta-a-tu-archivo-de-objectId'); // Importas tu helper existente

// Esquema para validar cada imagen individual dentro del array
const postImageValidatorSchema = Joi.object({
    url: Joi.string()
        .uri()
        .required()
        .messages({
            'string.base': 'La URL de la imagen debe ser un texto.',
            'string.empty': 'La URL de la imagen no puede estar vacía.',
            'string.uri': 'La URL de la imagen debe tener un formato válido.',
            'any.required': 'La URL de la imagen es obligatoria.'
        })
});

const createPostSchema = Joi.object({
    description: Joi.string()
        .allow('', null)
        .max(500)
        .messages({
            'string.base': 'La descripción debe ser un texto.',
            'string.max': 'La descripción no puede superar los 500 caracteres.'
        }),
    userId: objectId('El ID del usuario').optional(),

    // Array de imágenes: opcional, puede no venir ninguna o hasta 1000 como máximo
    post_images: Joi.array()
        .items(postImageValidatorSchema)
        .max(1000)
        .optional()
        .messages({
            'array.base': 'Las imágenes deben estar en un formato de lista.',
            'array.max': 'Un post no puede tener más de 1000 imágenes.'
        }),

    comentarios: Joi.forbidden().messages({
        'any.unknown': 'No se pueden enviar comentarios al momento de crear una publicación.'
    }),

    // Tags: array de ObjectIds usando tu helper
    tags: Joi.array()
        .items(objectId('El tag'))
        .optional()
        .messages({
            'array.base': 'Los tags deben ser una lista de IDs válidos.'
        })
});

module.exports = {
    createPostSchema
};