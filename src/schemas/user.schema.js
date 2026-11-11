const Joi = require('joi');

/**
 * Schema de validación para crear o actualizar un usuario.
 * 
 * Joi valida los datos recibidos en req.body antes de que 
 * el controlador los procese
 */
const schemaUser = Joi.object({
    nickName: Joi.string()
        .trim()
        .min(4)
        .max(20)
        .required()
        .messages({
            'string.base': 'nickName debe ser un texto',
            'string.empty': 'nickName no puede estar vacío',
            'string.min': 'nickName debe tener al menos {#limit} caracteres',
            'string.max': 'nickName debe tener como máximo {#limit} caracteres',
            'any.required': 'nickName es requerido'
        })
}).unknown(false) // No se permiten atributos adicionales

module.exports = { schemaUser };