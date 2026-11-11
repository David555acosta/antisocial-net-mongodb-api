
const { Router } = require('express');
const router = Router();

const User = require('../db/models/user');
const followerController = require('../controllers/followerController');

const {
    validadorId, validatorIdParam, validatorExist, validatorExistInBody, validatorSchema
} = require('../middlewares/generalValidators/validators');

const {
    validatorFollowNotExists, validatorFollowExists
} = require('../middlewares/followerValidator');

const { schemaFollower } = require('../schemas/follower.schema');


/**
 * GET /redSocial/followers
 *
 * Obtiene todas las relaciones de seguimiento.
 */
router.get(
    '/',
    followerController.getAllFollowers
);


/**
 * POST /redSocial/followers
 *
 * Crea una relación de seguimiento entre dos usuarios.
 *
 * Validamos:
 * 1. Formato de los IDs y que sean distintos (Joi).
 * 2. Existencia de ambos usuarios.
 * 3. Que la relación todavía no exista.
 */
router.post(
    '/',
    validatorSchema(schemaFollower),
    validatorExistInBody(User, 'followerId'),
    validatorExistInBody(User, 'followedId'),
    validatorFollowNotExists,
    followerController.addFollower
);


/**
 * DELETE /redSocial/followers/:followerId/:followedId
 *
 * Elimina una relación de seguimiento.
 */
router.delete(
    '/:followerId/:followedId',
    validatorIdParam('followerId'),
    validatorIdParam('followedId'),
    validatorFollowExists,
    followerController.deleteFollower
);


/**
 * GET /redSocial/followers/user/:id/followers
 *
 * Obtiene los seguidores de un usuario.
 */
router.get(
    '/user/:id/followers',
    validadorId,
    validatorExist(User),
    followerController.getFollowersByUserId
);


/**
 * GET /redSocial/followers/user/:id/following
 *
 * Obtiene los usuarios a los que sigue un usuario.
 */
router.get(
    '/user/:id/following',
    validadorId,
    validatorExist(User),
    followerController.getFollowingByUserId
);

module.exports = router;
