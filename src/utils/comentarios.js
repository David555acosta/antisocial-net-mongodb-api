// Devuelve el post como objeto plano, con solo los comentarios visibles (no vencidos).
// Usarlo en los endpoints que devuelven un post (GET /post, GET /post/:id).
const conComentariosVisibles = (post) => {
    const data = post.toJSON();
    data.comentarios = post.comentarios.filter(c => c.isVisible).map(c => c.toJSON());
    return data;
};

module.exports = { conComentariosVisibles };
