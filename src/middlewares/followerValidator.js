const User = require('../db/models/user');
/**
 * NOTA: Eliminamos los otros dos validadores del TP1 
 * "validatorFollowUsersExist" y "validatorFollowParams" 
 * debido que ya existen validadores generales reutilizables
 * "validatorExistInBody(User, campo)" y "validatorIdParam(param)"
 */


/**
 * 
 * POST /redSocial/followers
 * 
 * Comprueba que un seguimiento no exista previamente.
 * 
 * Los IDs y la existencia de ambos usuarios
 * deben validarse previamente
 */
const validatorFollowNotExists = async (req, res, next) => {
    const { followerId, followedId } = req.body;

    // Buscamos si el usuario ya sigue al otro.
    const existe = await User.exists({
        _id: followerId,
        following: followedId
    });

    if (existe) {
        return res.status(409).json({
            message: 'El seguimiento ya existe.'
        });
    }
    next();
}

/**
 * DELETE /redSocial/followers/:followerId/:followedId
 * 
 * Comprueba que exista la relación antes de eliminarla.
 */
const validatorFollowExists = async (req, res, next) => {
    const { followerId, followedId } = req.params;

    const existe = await User.exists({
        _id: followerId,
        following: followedId
    });

    if (!existe) {
        return res.status(404).json({
            message: 'El seguimiento no existe'
        });
    }

    next();
};

module.exports = {
    validatorFollowNotExists,
    validatorFollowExists
};