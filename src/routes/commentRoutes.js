const { Router } = require('express');
// mergeParams: para poder leer :postId, que está definido en la ruta donde se monta este router
const router = Router({ mergeParams: true });
const Post = require('../db/models/post');
const User = require('../db/models/user');
const commentController = require('../controllers/commentController');
const { validatorIdParam, validatorExist, validatorExistInBody, validatorSchema } = require('../middlewares/generalValidators/validators');
const { validatorCommentExist } = require('../middlewares/commentValidator');
const { schemaComment, schemaCommentUpdate } = require('../schemas/comment.schema');

const validarPost = [validatorIdParam('postId'), validatorExist(Post, 'postId')];
const validarComentario = [...validarPost, validatorIdParam('commentId'), validatorCommentExist];

router.get('/', validarPost, commentController.getComments);
router.post('/', validarPost, validatorSchema(schemaComment), validatorExistInBody(User, 'userId'), commentController.addComment);
router.get('/:commentId', validarComentario, commentController.getComment);
router.put('/:commentId', validarComentario, validatorSchema(schemaCommentUpdate), commentController.updateComment);
router.delete('/:commentId', validarComentario, commentController.deleteComment);

module.exports = router;
