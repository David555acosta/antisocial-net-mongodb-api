const Post = require('../db/models/post');

// Comentarios visibles del post (los vencidos se filtran con el virtual isVisible)
const getComments = async (req, res) => {
    const post = await Post.findById(req.params.postId);
    res.status(200).json(post.comentarios.filter(c => c.isVisible));
};

const getComment = async (req, res) => {
    const post = await Post.findById(req.params.postId);
    res.status(200).json(post.comentarios.id(req.params.commentId));
};

const addComment = async (req, res) => {
    const post = await Post.findById(req.params.postId);
    post.comentarios.push({ description: req.body.description, userId: req.body.userId });
    await post.save();
    res.status(201).json(post.comentarios[post.comentarios.length - 1]);
};

const updateComment = async (req, res) => {
    const post = await Post.findById(req.params.postId);
    const comment = post.comentarios.id(req.params.commentId);
    comment.description = req.body.description;
    await post.save();
    res.status(200).json(comment);
};

const deleteComment = async (req, res) => {
    const post = await Post.findById(req.params.postId);
    post.comentarios.pull({ _id: req.params.commentId });
    await post.save();
    res.status(200).json({ message: 'Comentario eliminado correctamente' });
};

module.exports = { getComments, getComment, addComment, updateComment, deleteComment };
