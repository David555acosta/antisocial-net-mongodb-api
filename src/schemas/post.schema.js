/*
const mongoose = require('mongoose');

// Sub-esquema para las imágenes incrustadas dentro del post
const postImageSchema = new mongoose.Schema({
    url: {
        type: String,
        required: true,
        trim: true
    }
}, { _id: false }); // Opcional: _id: false si no necesitas un _id independiente por cada imagen incrustada

// Sub-esquema para los comentarios incrustados con referencia al usuario
const commentSchema = new mongoose.Schema({
    description: {
        type: String,
        required: true,
        trim: true,
        minlength: 1
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    created_at: {
        type: Date,
        default: Date.now
    }
});

const postSchema = new mongoose.Schema({
    // La descripción no es obligatoria, pero si se pasa, se limpia y no debe quedar vacía
    description: {
        type: String,
        required: false,
        trim: true,
        validate: {
            validator: function(v) {
                // Si viene un valor (no es undefined ni null), validamos que no sea un string vacío
                return v == null || v.length > 0;
            },
            message: 'La descripción no puede estar vacía si se proporciona.'
        }
    },

    // Referencia al usuario autor del post
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    // Atributo calculado para la fecha de creación
    created_at: {
        type: Date,
        default: Date.now
    },

    // Atributo incrustado para las imágenes del post
    post_images: [postImageSchema],

    // Atributo incrustado para los comentarios (que a su vez referencian a un User)
    comentarios: [commentSchema],

    // Array de referencias hacia los Tags (permite que el Tag exista aunque se borre del post)
    tags: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tag'
    }]
}, {
    timestamps: false // Mantenemos timestamps en false como acordamos / definiste
});

// Registro y exportación del modelo Post
module.exports = mongoose.model('Post', postSchema);*/