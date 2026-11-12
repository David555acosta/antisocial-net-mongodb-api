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
  validatorUnique,
  validatorPostBelongsToUser,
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

/**
 * POST /redSocial/users/:id/posts
 * Crea una nueva publicación perteneciente a este usuario.
 * - Valida que el ID del usuario sea válido y que el usuario exista.
 */
router.post(
  "/:id/posts",
  validadorId,
  validatorExist(User),
  postController.createPost,
);

/**
 * *
 * PUT /redSocial/users/:id/posts/:postId
 * Actualiza una publicación específica de este usuario.
 * - Valida que el usuario exista. (Luego en el controlador validaremos que el post le pertenezca).
 */
router.put(
  "/:id/posts/:postId",
  validadorId, // Valida que el :id de usuario sea válido
  validatorExist(User), // Valida que el usuario exista en la BD
  validatorPostBelongsToUser, // Valida que el postId sea válido, exista y sea del usuario
  postController.updatePostById,
);

/**
 * DELETE /redSocial/users/:id/posts/:postId
 * Elimina una publicación específica de este usuario.
 */
router.delete(
  "/:id/posts/:postId",
  validadorId,
  validatorExist(User),
  validatorPostBelongsToUser,
  postController.deletePostById,
);

router.post(
  "/:id/posts/:postId/comments",
  validatorIdParam(["id", "postId"]),
  checkBelongsTo(Post, "userId", "postId"),
  postController.addCommentToUserPost,
);

module.exports = router;
