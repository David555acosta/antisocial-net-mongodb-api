const mongoose = require('mongoose');
const User = require('../db/models/user');

/**  
 * Por el momento solo migro a MongoDB endpoints que son de User,
 * Falta migrar el resto de endpoints que contenía este archivo
 * 
 * Las operaciones de Posts y Comments se migrarán en sus respectivos módulos
 * 
 * Las validaciones de datos, formatos de IDS y existencia
 * se realizan previamente mediante middlewares
 */


/**
 * Obtiene todos los usuarios de la base de datos.
 * 
 * GET /redSocial/users
 */
const getUsers = async (req, res) => {
    // find() sin filtros devuelve todos los documentos.
    const users = await User.find();

    return res.status(200).json(users);
};

/**
 * Obtiene un usuario mediante su ObjectId.
 * 
 * GET /redSocial/users/:id
 */
const getUserById = async (req, res) => {
    // Equivalente a findByPk(id) de Sequelize,
    const user = await User.findById(req.params.id);
    
    return res.status(200).json(user);
};

/**
 * Crea un usuario nuevo en la base de datos.
 * 
 * POST /redSocial/users
 */
const createUser = async (req, res) => {
    const { nickName } = req.body;

    // create() inserta un nuevo documento en la colección de usuarios.
    const user = await User.create({ nickName });

    return res.status(201).json(user);
}

/**
 * Actualiza el nickName de un usuario existente.
 * 
 * PUT /redSocial/users/:id
 */
const updateUserById = async (req, res) => {
    const { nickName } = req.body;

    const user = await User.findByIdAndUpdate( // Equivalente a update() de Sequelize
        req.params.id,
        { nickName }, {
            new: true, // Devuelve el documento actualizado
            runValidators: true // Ejecuta las validaciones definidas en el esquema de Mongoose
        }
    );

    return res.status(200).json(user);
}

/**
 * DELETE /redSocial/users/:id
 * 
 * Elimina un usuario y limpia sus referencias
 * en followers y following de otros usuarios.
 *
 *
 * Utilizamos una transacción para garantizar
 * que las operaciones se completen juntas.
 *
 * Pendiente: coordinar el borrado de Posts
 * y Comments con sus respectivos responsables.
 */
const deleteUserById = async (req, res) => {
    const { id } = req.params;
    // mongoose.connection.transaction agrupa las operaciones en uan transacción;
    // Si ocurre un error antes de completarla, se revierten los cambios
    await mongoose.connection.transaction(async (session) => {

        // Eliminamos las referencias al usuario
        // en todos los arrays followers y following.
        await User.updateMany( // Busca todos los documentos de la colección User y modifica los que tengan referencias al usuario eliminado
            {},
            {
                $pull: { // Elimina ese identificador de ambos array, sin borrar otros seguidores.
                    followers: id,
                    following: id
                }
            },
            { session }
        );

        // Eliminamos el documento del usuario.
        await User.findByIdAndDelete(id, { session }); // Elimina el documento del usuario
    });

    return res.status(200).json({
        message: 'Usuario eliminado correctamente'
    });
};

module.exports = { 
    getUsers, getUserById, createUser, updateUserById, deleteUserById
};