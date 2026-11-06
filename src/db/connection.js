const mongoose = require('mongoose');

// Mantiene el contrato del TP1: las respuestas devuelven "id" (no "_id" ni "__v")
mongoose.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (doc, ret) => { delete ret._id; }
});

const connectDB = async () => {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error('Falta la variable de entorno MONGO_URI');
    await mongoose.connect(uri);
    console.log('Conectado a MongoDB');
};

module.exports = { connectDB };
