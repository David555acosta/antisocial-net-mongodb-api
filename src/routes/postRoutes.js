const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController");

const { validadorId } = require("../middlewares/generalValidators/validators");

// Endpoint 1: Dado un post, ver quién fue el usuario que lo creó
router.get("/:id/author", validadorId ,postController.getPostAuthor);

// Endpoint 2: Dado un post, ver todos los comentarios de ese post
router.get("/:id/comments", validadorId, postController.getPostComments);

module.exports = router;
