const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController");

const { validadorId , validatorExist } = require("../middlewares/generalValidators/validators");
const Post = require("../db/models/post");

router.get("/",postController.getAllPost);


router.get("/:id", validadorId, validatorExist(Post) , postController.getPostById);


router.get("/:id/author", validadorId, validatorExist(Post)  , postController.getPostAuthor);



router.get("/:id/comments", validadorId, validatorExist(Post) ,  postController.getPostComments);

module.exports = router;
