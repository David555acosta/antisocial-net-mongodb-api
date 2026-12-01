const Post = require("../db/models/post");
const Tag = require("../db/models/tag");
const { conComentariosVisibles } = require("../utils/comentarios");

const getAllPost = async (req, res, next) => {
  try {
    const posts = await Post.find().select({
      description: 1,
      userId: 1,
      _id: 1,
      comentarios: 1,
    });

    const postsVisibles = posts.map((post) => {
      const data = conComentariosVisibles(post);
      data.comentarios = data.comentarios.slice(0, 5);
      return data;
    });

    res.json({
      posts: postsVisibles,
    });
  } catch (error) {
    next(error);
  }
};

const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    res.json({
      post: conComentariosVisibles(post),
    });
  } catch (error) {
    next(error);
  }
};

//dado un post que se vea el autor
const getPostAuthor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id).populate("userId");

    res.json({
      author: post.userId,
    });
  } catch (error) {
    next(error);
  }
};

//dado un post que se vean todos sus comentarios
const getPostComments = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id).populate("comentarios.userId");

    res.json({
      total: post.comentarios.length,
      comments: post.comentarios, //
    });
  } catch (error) {
    next(error);
  }
};

///desde usuario

const createPost = async (req, res, next) => {
  try {
    const { id: userId } = req.params; // El ID del usuario viene de la URL
    const { description, post_images, tags } = req.body;

    let tagIds = [];

    // Si el usuario envió tags (ej: array de strings como ["#futbol", "#nodejs"])
    if (tags && Array.isArray(tags)) {
      for (const tagName of tags) {
        const cleanTag = tagName.trim().toLowerCase();

        // Buscamos si el tag ya existe globalmente
        let existingTag = await Tag.findOne({ description: cleanTag });

        if (existingTag) {
          tagIds.push(existingTag._id);
        } else {
          // SI NO EXISTE: Lo creamos al vuelo en la colección global de Tag
          const newTag = await Tag.create({ description: cleanTag });
          tagIds.push(newTag._id);
        }
      }
    }

    // Creamos el post vinculando el userId de la ruta y los tags procesados
    const newPost = await Post.create({
      description,
      userId,
      post_images: post_images || [],
      tags: tagIds,
    });

    return res.status(201).json({
      message: "Publicación creada con éxito",
      post: newPost,
    });
  } catch (error) {
    next(error);
  }
};

const updatePostById = async (req, res, next) => {
  try {
    const { postId } = req.params;

    const updatedPost = await Post.findByIdAndUpdate(postId, req.body, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      message: "Publicación actualizada con éxito",
      post: updatedPost,
    });
  } catch (error) {
    next(error);
  }
};

const deletePostById = async (req, res, next) => {
  try {
    const { postId } = req.params;

    await Post.findByIdAndDelete(postId);

    return res.status(200).json({
      message: "Publicación eliminada con éxito",
    });
  } catch (error) {
    next(error);
  }
};

const addCommentToUserPost = async (req, res, next) => {
  try {
    const { id: authorId, postId } = req.params;
    const { userId } = req.params;

    const { content } = req.body;

    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      {
        $push: {
          comments: {
            userId: userId,
            content: content,
            createdAt: new Date(),
          },
        },
      },
      { new: true },
    );

    res.status(201).json({
      message: "Comentario agregado con éxito",
      post: updatedPost,
    });
  } catch (error) {
    next(error);
  }
};



const addPostImage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { url } = req.body;

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      { $push: { post_images: { url } } },
      { new: true, runValidators: true }
    );

    return res.status(201).json({
      message: "Imagen agregada con éxito",
      post: updatedPost,
    });
  } catch (error) {
    next(error);
  }
};

const deletePostImage = async (req, res, next) => {
  try {
    const { id, imageId } = req.params;

    const post = await Post.findById(id).select("post_images");
    const imageExists = post.post_images.some(
      (img) => img._id.toString() === imageId
    );

    if (!imageExists) {
      return res.status(404).json({
        message: "La imagen no existe en esta publicación.",
      });
    }

    await Post.findByIdAndUpdate(id, {
      $pull: { post_images: { _id: imageId } },
    });

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPost,
  getPostById,
  createPost,
  updatePostById,
  deletePostById,
  getPostAuthor,
  getPostComments,
  addCommentToUserPost,
  addPostImage,
  deletePostImage
};
