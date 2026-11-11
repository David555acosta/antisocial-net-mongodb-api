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
 * Elimina un usuario de la base de datos con su ObjectId.
 * 
 * DELETE /redSocial/users/:id
 * 
 * Pendiente: implementar eliminación consistente de referencias, posts
 *  y comentarios asociados al usuario eliminado.
 */
const deleteUserById = async (req, res) => {
    await User.findByIdAndDelete(req.params.id); // Equivalente a destroy() de Sequelize

    return res.status(200).json({ 
        message: 'Usuario eliminado correctamente' 
    });
};

module.exports = { 
    getUsers, getUserById, createUser, updateUserById, deleteUserById
};