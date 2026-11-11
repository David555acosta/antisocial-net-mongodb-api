const Post = require("../db/models/post");
const Tag = require("../db/models/tag");

const Post = require("../models/Post");
const Comment = require("../models/Comment"); // Asumiendo que tienes este modelo para los comentarios

/**
 * 1. Dado un post, devuelve el usuario que lo creó.
 * Ruta: GET /api/posts/:id/author
 */
const getPostAuthor = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Buscamos el post y poblamos la referencia al usuario creador
    const post = await Post.findById(id).populate("userId"); // Reemplaza 'userId' por el nombre real del campo en tu schema

    if (!post) {
      return res.status(404).json({
        message: "La publicación no existe.",
      });
    }

    // Si el post existe pero no tiene un usuario asociado por alguna razón
    if (!post.userId) {
      return res.status(404).json({
        message: "No se encontró el usuario creador de esta publicación.",
      });
    }

    res.json({
      author: post.userId,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. Dado un post, devuelve todos sus comentarios.
 * Ruta: GET /api/posts/:id/comments
 */
const getPostComments = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Opcional pero recomendado: Verificar primero si el post existe
    const postExists = await Post.findById(id);

    // Buscamos todos los comentarios que pertenezcan a este postId
    const comments = await Comment.find({ postId: id }); // Reemplaza 'postId' por el campo FK en tu modelo Comment

    res.json({
      total: comments.length,
      comments,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPostAuthor,
  getPostComments,
};

// Usuario -> Post
/////////////////////////////////////////////////
// 1. Crear una publicación asociada a un usuario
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
      comentarios: [], // Arranca sin comentarios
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
        // Extraemos ambos IDs directamente de los parámetros de la URL
        const { id: authorId, postId } = req.params; // :id (dueño del post) o renómbralo según tu ruta
        const { userId } = req.params; // O el nombre del param que use el autor del comentario si viaja en la URL
        
        // Lo que viene en el body es netamente el contenido (puede ser un string o un objeto con la propiedad content)
        const { content } = req.body; 

        const updatedPost = await Post.findByIdAndUpdate(
            postId,
            {
                $push: {
                    comments: {
                        userId: userId, // Quien escribe el comentario (venido de params)
                        content: content, // El texto del comentario (venido de body)
                        createdAt: new Date()
                    }
                }
            },
            { new: true }
        );

        res.status(201).json({
            message: "Comentario agregado con éxito",
            post: updatedPost
        });
    } catch (error) {
        next(error);
    }
};


module.exports = {
  createPost,
  updatePostById,
  deletePostById,
  addCommentToUserPost
};
