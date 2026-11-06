const mongoose = require('mongoose');

const tagSchema = new mongoose.Schema({
    description: { type: String, required: true, trim: true, maxlength: 30, unique: true }
});

module.exports = mongoose.model('Tag', tagSchema);
