const Joi = require('joi');

// Id de MongoDB: string hexadecimal de 24 caracteres
const objectId = (campo) => Joi.string().hex().length(24).messages({
    'string.base': `${campo} debe ser un id válido`,
    'string.empty': `${campo} no puede estar vacío`,
    'string.hex': `${campo} debe ser un id válido (hexadecimal)`,
    'string.length': `${campo} debe tener 24 caracteres`
});

module.exports = { objectId };
