const validatorSubdocExists = (Model, arrayField, paramName, notFoundMessage) => {
  return async (req, res, next) => {
    try {
      const { id } = req.params;
      const subdocId = req.params[paramName];

      const doc = await Model.findById(id).select(arrayField);
      if (!doc) {
        return res.status(404).json({
          message: "Recurso no encontrado.",
        });
      }

      const items = doc[arrayField] || [];
      const exists = items.some(
        (item) => item._id && item._id.toString() === subdocId
      );

      if (!exists) {
        return res.status(404).json({
          message: notFoundMessage || "El elemento no existe en el recurso.",
        });
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
};

module.exports = { validatorSubdocExists };