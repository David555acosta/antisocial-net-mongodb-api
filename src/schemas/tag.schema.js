const Joi = require('joi');

const schemaTag = Joi.object({
    description: Joi.string().trim().min(2).max(30).required().messages({
        'string.base': 'description debe ser un texto',
        'string.empty': 'description no puede estar vacío',
        'string.min': 'description debe tener como mínimo {#limit} caracteres',
        'string.max': 'description debe tener como máximo {#limit} caracteres',
        'any.required': 'description es requerido'
    })
}).unknown(false).messages({
    'object.unknown': 'El atributo {#label} no está permitido'
});

module.exports = { schemaTag };
