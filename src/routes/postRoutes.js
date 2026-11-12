const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController");

const { validadorId , validatorExist } = require("../middlewares/generalValidators/validators");
const Post = require("../db/models/post");

//traer todos los posts , se podria agregar una paginacion o que filtre por tag simulando scroll
router.get("/",postController.getAllPost);


//traer datos mas especificos de una publicacion
router.get("/:id", validadorId, postController.getPostById);

// Endpoint 1: Dado un post, ver quién fue el usuario que lo creó
router.get("/:id/author", validadorId, postController.getPostAuthor);

// Endpoint 2: Dado un post, ver todos los comentarios de ese post
router.get("/:id/comments", validadorId, postController.getPostComments);

module.exports = router;
