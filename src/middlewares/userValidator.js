/**  
 * Por el momento solo migro a MongoDB ValidatorUnique que es de User,
 * Falta migrar el resto de validaciones que contenía este archivo
 * 
 * validadorIdPost, validatorPostHasUser y validatorCommentOwner. 
 */

/**
 * Verifica que el valor de un campo sea único.
 * 
 * Se utiliza para impedir que dos usuarios tengan el mismo nickName.
 * 
 * @param {Model} modelo - Modelo de Mongoose a consultar.
 * @param {string} campo - Campo que queremos validar (nickName).
 */

// NOTA: Este middleware debe ejecutarse después de validar el formato del ID.
// Si llega un ID inválido, la validación general debería responder 400 antes de consultar MongoDB.
const validatorUnique = (modelo, campo) => {
    return async (req, res, next) => {
        try {
            // Valor recibido en el body de la petición
            const valor = req.body[campo];

            // Filtro para buscar el valor en MongoDB
            const filtro = {
                [campo]: valor
            };
            
            /**
             * Si estamos actualizando un usuario,
             * excluimos su propio documento de la búsqueda
             * para permitir que el nickName no cambie y siga siendo válido.
             */
            if (req.params.id) { // Si hay un id en los parámetros de la ruta, significa que estamos actualizando un usuario
                filtro._id = { $ne: req.params.id }; // $ne significa "not equal" en MongoDB
            }

            // Buscamos en la base de datos si existe un documento con el mismo valor
            const existe = await modelo.findOne(filtro);
            
            if (existe) {
                // Si existe, respondemos con un error 409 (Conflict)
                return res.status(409).json({
                    errores: [{
                        atributo: campo,
                        error: `${campo} ya existe`
                    }]
                });
            }

            // Si no existe, continuamos al siguiente middleware
            next();

        } catch (error) { 
            // Si ocurre un error en la consulta a la base de datos
            // delegamos el error al manejador de errores global de Express
            next(error);
        }
    };
};


// Middleware para verificar que el post exista y pertenezca al usuario de la URL
const validatorPostBelongsToUser = async (req, res, next) => {
    try {
        const { id: userId, postId } = req.params;

        // Opcional: Validar formato del postId antes de buscar por si acaso
        if (!esObjectId(postId)) {
            return res.status(400).json({
                message: `El postId ${postId} no es un id válido`
            });
        }

        const post = await Post.findOne({ _id: postId, userId: userId });
        
        if (!post) {
            return res.status(404).json({
                message: "La publicación no existe o no pertenece a este usuario."
            });
        }

        // Si quieres, puedes inyectar el post en req para usarlo luego en el controlador y evitar buscarlo de nuevo
        req.post = post;
        next();
    } catch (error) {
        next(error);
    }
};

module.exports = { validatorUnique , validatorPostBelongsToUser };