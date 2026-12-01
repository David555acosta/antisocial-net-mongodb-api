const mongoose = require('mongoose');
const { commentCutoff } = require('../../config/comments');

// Sub-esquema para las imágenes incrustadas dentro del post
const postImageSchema = new mongoose.Schema({
    url: {
        type: String,
        required: true,
        trim: true
    }
}, { _id: false });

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

commentSchema.virtual('isVisible').get(function () {
    return this.created_at >= commentCutoff();
});

const postSchema = new mongoose.Schema({
    // La descripción no es obligatoria, pero si se pasa, se limpia y no debe quedar vacía
    description: {
        type: String,
        required: false,
        trim: true,
        validate: {
            validator: function (v) {
                // Si viene un valor (no es undefined ni null), validamos que no sea un string vacío
                return v == null || v.length > 0;
            },
            message: 'La descripción no puede estar vacía si se proporciona.'
        }
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    created_at: {
        type: Date,
        default: Date.now
    },
    post_images: [postImageSchema],

    comentarios: [commentSchema],

    tags: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tag'
    }]
}, {
    timestamps: false // Mantenemos timestamps en false como acordamos / definiste
});


module.exports = mongoose.model('Post', postSchema);