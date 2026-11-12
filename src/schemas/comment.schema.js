const Joi = require('joi');
const { objectId } = require('./objectId');

const description = Joi.string().trim().min(1).max(500).required().messages({
    'string.base': 'description debe ser un texto',
    'string.empty': 'description no puede estar vacío',
    'string.min': 'description debe tener como mínimo {#limit} caracter',
    'string.max': 'description debe tener como máximo {#limit} caracteres',
    'any.required': 'description es requerido'
});

const noPermitido = { 'object.unknown': 'El atributo {#label} no está permitido' };

// Crear un comentario: texto + autor
const schemaComment = Joi.object({
    description,
    userId: objectId('userId').required().messages({ 'any.required': 'userId es requerido' })
}).unknown(false).messages(noPermitido);

// Editar un comentario: solo se puede cambiar el texto
const schemaCommentUpdate = Joi.object({
    description
}).unknown(false).messages(noPermitido);

module.exports = { schemaComment, schemaCommentUpdate };
