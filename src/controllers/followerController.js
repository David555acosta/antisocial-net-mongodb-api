
const mongoose = require('mongoose');
const User = require('../db/models/user');

/**
 * GET /redSocial/followers
*
 * Obtiene todas las relaciones de seguimiento.
 *
 * Como ya no existe la colección Follower,
 * construimos las relaciones desde el array
 * following de cada usuario.
 */
const getAllFollowers = async (req, res) => {
    const users = await User.find()
        .select('_id following');

    const followers = [];

    for (const user of users) {
        for (const followedId of user.following) {
            followers.push({
                followerId: user.id,
                followedId: followedId.toString()
            });
        }
    }

    return res.status(200).json(followers);
};


/**
 * POST /redSocial/followers
 *
 * Crea una relación de seguimiento.
 *
 * followerId: usuario que comienza a seguir.
 * followedId: usuario que será seguido.
 *
 * Los middlewares validan previamente:
 * - Formato de los IDs.
 * - Existencia de ambos usuarios.
 * - Que no sea un seguimiento duplicado.
 */
const addFollower = async (req, res) => {
    const { followerId, followedId } = req.body;

    // La transacción garantiza que ambos documentos
    // se actualicen juntos o no se actualice ninguno.
    await mongoose.connection.transaction(async (session) => {

        // Agregamos el usuario seguido al array following.
        await User.findByIdAndUpdate(
            followerId,
            { $addToSet: { following: followedId } },
            // $addToSet Agrega un elemento a un array si todavía no existe.
            { session }
        );

        // Agregamos el seguidor al array followers.
        await User.findByIdAndUpdate(
            followedId,
            { $addToSet: { followers: followerId } },
            { session }
        );
    });

    return res.status(201).json({
        followerId,
        followedId
    });
};


/**
 * DELETE /redSocial/followers/:followerId/:followedId
*
 * Elimina una relación de seguimiento.
 */
const deleteFollower = async (req, res) => {
    const { followerId, followedId } = req.params;

    await mongoose.connection.transaction(async (session) => {

        // Quitamos al usuario seguido del array following.
        await User.findByIdAndUpdate(
            followerId,
            { $pull: { following: followedId } },
            // $pull Elimina los elementos de un array que coincidan con un valor.
            { session }
        );

        // Quitamos al seguidor del array followers.
        await User.findByIdAndUpdate(
            followedId,
            { $pull: { followers: followerId } },
            { session }
        );
    });

    return res.status(200).json({
        message: 'Seguimiento eliminado correctamente'
    });
};


/**
 * Obtiene los seguidores de un usuario.
 *
 * GET /redSocial/followers/user/:id/followers
 */
const getFollowersByUserId = async (req, res) => {
    const user = await User.findById(req.params.id)
        .populate('followers', 'nickName');

    return res.status(200).json(user.followers);
};


/**
 * Obtiene los usuarios a los que sigue un usuario.
 *
 * GET /redSocial/followers/user/:id/following
 */
const getFollowingByUserId = async (req, res) => {
    const user = await User.findById(req.params.id)
        .populate('following', 'nickName');

    return res.status(200).json(user.following);
};


module.exports = {
    getAllFollowers,
    addFollower,
    deleteFollower,
    getFollowersByUserId,
    getFollowingByUserId
};
