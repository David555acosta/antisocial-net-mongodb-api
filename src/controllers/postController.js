const Post = require("../db/models/post");
const Tag = require("../db/models/tag");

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
            comentarios: [] // Arranca sin comentarios
        });

        return res.status(201).json({
            message: "Publicación creada con éxito",
            post: newPost
        });
    } catch (error) {
        next(error);
    }
};


const updatePostById = async (req, res, next) => {
    try {
        const { postId } = req.params;

        const updatedPost = await Post.findByIdAndUpdate(
            postId, 
            req.body, 
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            message: "Publicación actualizada con éxito",
            post: updatedPost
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
            message: "Publicación eliminada con éxito"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPost,
    updatePostById,
    deletePostById
};