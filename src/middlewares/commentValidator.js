const Post = require('../db/models/post');

// 404 si el comentario no existe dentro de ese post
const validatorCommentExist = async (req, res, next) => {
    const { postId, commentId } = req.params;
    if (!(await Post.exists({ _id: postId, 'comentarios._id': commentId }))) {
        return res.status(404).json({
            message: `El comentario ${commentId} no existe en el post ${postId}`
        });
    }
    next();
};

module.exports = { validatorCommentExist };
