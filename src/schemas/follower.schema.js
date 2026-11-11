const Joi = require('joi');
const { objectId } = require('./objectId')

/**
 * Schema para crear una relación de seguimiento.
 * 
 * followerId: usuario que sigue.
 * followedId: usuario que será seguido.
 */
const schemaFollower = Joi.object({
    followerId: objectId('followerId').required(),

    followedId: objectId('followedId').required()
        .invalid(Joi.ref('followerId'))
        .messages({
            'any.invalid': 'Un usuario no puede seguirse a sí mismo.'
        })
}).unknown(false);

module.exports = { schemaFollower };
    