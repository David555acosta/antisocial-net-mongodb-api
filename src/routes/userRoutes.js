const { Router } = require("express");
const router = Router();

const User = require("../db/models/user");
const Post = require("../db/models/post");

const userController = require("../controllers/userController");
const postController = require("../controllers/postController");
const commentController = require("../controllers/commentController");

// Asegúrate de importar los middlewares que usas en las rutas:
const {
  validadorId,
  validatorExist,
  validatorSchema,
  validatorIdParam, // <-- Añadir si faltaba
  checkBelongsTo, // <-- Añadir si faltaba
} = require("../middlewares/generalValidators/validators"); // Ajusta la ruta si es diferente

const { validatorUnique } = require("../middlewares/userValidator");
const { schemaUser } = require("../schemas/user.schema");
const { schemaPost , postImageValidatorSchema } = require("../schemas/post.schema");
const {validatorSubdocExists} = require("../middlewares/postImageValidator");
const { schemaComment } = require("../schemas/comment.schema");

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

// RUTAS DE POSTS ASOCIADAS AL USUARIO

//Post

router.post(
  "/:id/posts",
  validadorId,
  validatorExist(User),
  validatorSchema(schemaPost),
  postController.createPost,
);

router.put(
  "/:id/posts/:postId",
  validatorIdParam(["id", "postId"]),
  validatorExist(User),
  checkBelongsTo(Post, "userId", "postId"),
  validatorSchema(schemaPost),
  postController.updatePostById,
);

router.delete(
  "/:id/posts/:postId",
  validatorIdParam(["id", "postId"]),
  validatorExist(User),
  checkBelongsTo(Post, "userId", "postId"),
  postController.deletePostById,
);

////Comentarios

router.post(
  "/:id/posts/:postId/comments",
  validatorIdParam(["id", "postId"]),
  validatorExist(User, "id"), // Verifica que el autor exista
  validatorExist(Post, "postId"), // Verifica que el post exista
  validatorSchema(schemaComment), // Asegúrate de que schemaComment NO exija userId en el body si ya viene por params
  commentController.addComment,
);

router.put(
  "/:id/posts/:postId/comments/:commentId",
  validatorIdParam(["id", "postId", "commentId"]),
  validatorExist(User, "id"),
  validatorExist(Post, "postId"), // Verifica que commentId exista y pertenezca a :id
  validatorSchema(schemaComment),
  commentController.updateComment,
);

router.delete(
  "/:id/posts/:postId/comments/:commentId",
  validatorIdParam(["id", "postId", "commentId"]),
  validatorExist(User, "id"),
  validatorExist(Post, "postId"),
  commentController.deleteComment,
);




///A fin a imagenes


// Imágenes de un post del usuario
router.post(
  "/:id/posts/:postId/images",
  validatorIdParam(["id", "postId"]),
  validatorExist(User, "id"),
  validatorExist(Post, "postId"),
  checkBelongsTo(Post, "userId", "postId"),
  validatorSchema(postImageValidatorSchema),
  postController.addPostImage,
);

router.delete(
  "/:id/posts/:postId/images/:imageId",
  validatorIdParam(["id", "postId", "imageId"]),
  validatorExist(User, "id"),
  validatorExist(Post, "postId"),
  checkBelongsTo(Post, "userId", "postId"),
  validatorSubdocExists(
    Post,
    "post_images",
    "postId",
    "imageId",
    "La imagen no existe en esta publicación.",
  ),
  postController.deletePostImage,
);

module.exports = router;
