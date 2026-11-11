const mongoose = require('mongoose');

/**
 * Modelo User
 * 
 * Representa un usuario registrado en la red social.
 * 
 * La relación de esguidores es autorreferenciada:
 * tanto followers como following almacenan referencias a documentos de 
 * la misma colección User.
 */
const userSchema = new mongoose.Schema({
    
    // El nombre de usuario es único y obligatorio, con éste se identifica al usuario.
    nickName: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minLength: 4,
        maxLength: 20
    },

    // Followers: Usuarios que siguen a este usuario.
    // Se almacenan en sus ObjectId, no es un documento completo.
    followers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],

    // Following: Usuarios a los que este usuario sigue.
    following: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],}, 
    {
        // Conservo el timestamps en false como en el TP1.
        // Esto significa que no se almacenarán automáticamente las 
        // fechas de creación y actualización del documento.
        timestamps: false
    }
);

// Registro del modelo User en Mongoose.
module.exports = mongoose.model('User', userSchema);