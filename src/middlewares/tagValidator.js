const { Tag } = require('../db/models');

// 409 si ya existe otro tag con esa descripción (en PUT se excluye el propio).
// La garantía real es el índice único del schema; esto da un mensaje claro.
const validatorTagNameUnique = async (req, res, next) => {
    const filtro = { description: req.body.description };
    if (req.params.id) filtro._id = { $ne: req.params.id };
    if (await Tag.exists(filtro)) {
        return res.status(409).json({ message: `El tag ${req.body.description} ya existe` });
    }
    next();
};

module.exports = { validatorTagNameUnique };
