const { Tag } = require('../db/models');

const getTags = async (req, res) => {
    res.status(200).json(await Tag.find());
};

const getTagById = async (req, res) => {
    res.status(200).json(await Tag.findById(req.params.id));
};

const addTag = async (req, res) => {
    res.status(201).json(await Tag.create(req.body));
};

const updateTag = async (req, res) => {
    const tag = await Tag.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json(tag);
};

const deleteTag = async (req, res) => {
    await Tag.findByIdAndDelete(req.params.id);
    res.status(204).send();
};

module.exports = { getTags, getTagById, addTag, updateTag, deleteTag };
