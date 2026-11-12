const { Router } = require("express");
const router = Router();

const User = require("../db/models/user");
const Post = require("../db/models/post");

const userController = require("../controllers/userController");
const postController = require("../controllers/postController");

// Asegúrate de importar los middlewares que usas en las rutas:
const {
  validadorId,
  validatorExist,
  validatorSchema,
  validatorIdParam, // <-- Añadir si faltaba
  checkBelongsTo     // <-- Añadir si faltaba
} = require("../middlewares/generalValidators/validators"); // Ajusta la ruta si es diferente

const {
  validatorUnique
} = require("../middlewares/userValidator");
const { schemaUser } = require("../schemas/user.schema");

/**
 * GET /redSocial/users
 *
 * Obtiene todos los usuarios de la base de datos.
 */
router.get("/", userController.getUsers);

/**
 * GET /redSocial/users/:id
 *
 * Obtiene un usuario mediante su ObjectId.
 *
 * Valida que el id sea un ObjectId válido y
 * que exista un usuario con ese id en la base de datos.
 *
 */
router.get(
  "/:id",
  validadorId,
  validatorExist(User),
  userController.getUserById,
);

/**
 * POST /redSocial/users
 *
 * Crea un usuario nuevo en la base de datos.
 *
 * Valida que el nickName sea único antes de crear el usuario.
 */
router.post(
  "/",
  validatorSchema(schemaUser),
  validatorUnique(User, "nickName"),
  userController.createUser,
);

/**
 * PUT /redSocial/users/:id
 *
 * Actualiza el nickName de un usuario existente.
 *
 * Valida el ID, la existencia del usuario,
 * los datos recibidos y la unicidad del nickName antes de actualizar el usuario.
 */
router.put(
  "/:id",
  validadorId,
  validatorExist(User),
  validatorSchema(schemaUser),
  validatorUnique(User, "nickName"),
  userController.updateUserById,
);

/**
 * DELETE /redSocial/users/:id
 *
 * Elimina un usuario de la base de datos con su ObjectId.
 *
 * Comprueba que el usuario exista antes de eliminarlo.
 *
 * Pendiente: Implementar la eliminación consistente
 * de followers, following, posts y comentarios asociados al usuario.
 */
router.delete(
  "/:id",
  validadorId,
  validatorExist(User),
  userController.deleteUserById,
);

// ==========================================
// RUTAS DE POSTS ASOCIADAS AL USUARIO
// ==========================================

router.post(
    "/:id/posts",
    validadorId,                          // 1. Valida formato de :id (400)
    validatorExist(User),
    validatorSchema(Post),                // 2. Valida que el usuario exista en BD (404)
    postController.createPost             // 3. Controlador de creación
);

/**
 * PUT /redSocial/users/:id/posts/:postId
 * Actualiza una publicación específica de este usuario.
 */
router.put(
    "/:id/posts/:postId",
    validatorIdParam(["id", "postId"]),   // 1. Valida el formato de AMBOS IDs de la URL (400)
    validatorExist(User),                 // 2. Valida que el usuario exista (404)
    checkBelongsTo(Post, "userId", "postId"), // 3. Valida que el post exista y pertenezca al usuario (404)
    postController.updatePostById         // 4. Controlador de actualización
);

/**
 * DELETE /redSocial/users/:id/posts/:postId
 * Elimina una publicación específica de este usuario.
 */
router.delete(
    "/:id/posts/:postId",
    validatorIdParam(["id", "postId"]),   // 1. Valida el formato de AMBOS IDs de la URL (400)
    validatorExist(User),                 // 2. Valida que el usuario exista (404)
    checkBelongsTo(Post, "userId", "postId"), // 3. Reemplaza al antiguo validador específico de borrado
    postController.deletePostById         // 4. Controlador de eliminación
);

/**
 * POST /redSocial/users/:id/posts/:postId/comments
 * Agrega un comentario a una publicación del usuario.
 */
router.post(
    "/:id/posts/:postId/comments",
    validatorIdParam(["id", "postId"]),   // 1. Valida formato de AMBOS IDs (400)
    validatorExist(User),                 // 💡 Recomendable: asegurar que el usuario dueno también exista antes de comentar
    checkBelongsTo(Post, "userId", "postId"), // 2. Valida pertenencia del post al usuario (404)
    postController.addCommentToUserPost   // 3. Controlador para agregar el comentario
);


module.exports = router;
