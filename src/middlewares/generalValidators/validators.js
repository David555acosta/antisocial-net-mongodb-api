const mongoose = require("mongoose");

// Solo acepta un ObjectId o un string hexadecimal de 24 caracteres.
// (mongoose.isValidObjectId también da true para cualquier string de 12 caracteres.)
const esObjectId = (valor) => mongoose.isObjectIdOrHexString(valor);

// 400 si el parámetro de la URL no es un ObjectId válido
const validatorIdParam = (params = "id") => {
    const paramsArray = Array.isArray(params) ? params : [params];

    return (req, res, next) => {
        for (const param of paramsArray) {
            const valor = req.params[param];
            if (!esObjectId(valor)) {
                return res.status(400).json({
                    message: `El ${param} ${valor} no es un id válido (deben ser 24 caracteres hexadecimales)`,
                });
            }
        }
        next();
    };
};
const validadorId = validatorIdParam("id");

// 404 si no existe el documento (el id ya debe haberse validado con validadorId)
const validatorExist =
  (modelo, param = "id") =>
  async (req, res, next) => {
    const id = req.params[param];
    if (!(await modelo.exists({ _id: id }))) {
      return res.status(404).json({
        message: `El id ${id} no existe en el modelo ${modelo.modelName}`,
      });
    }
    next();
  };

// Para ids que llegan en el body (idUser, idPost, idTag...): 400 si el formato es inválido, 404 si no existe
const validatorExistInBody = (modelo, campo) => async (req, res, next) => {
  const id = req.body[campo];
  if (!esObjectId(id)) {
    return res
      .status(400)
      .json({ message: `El ${campo} ${id} no es un id válido` });
  }
  if (!(await modelo.exists({ _id: id }))) {
    return res.status(404).json({
      message: `El ${campo} ${id} no existe en el modelo ${modelo.modelName}`,
    });
  }
  next();
};

// 400 con la lista de errores de Joi; deja en req.body el valor ya normalizado
const validatorSchema = (schema) => (req, res, next) => {
  const result = schema.validate(req.body ?? {}, { abortEarly: false });
  if (result.error) {
    return res.status(400).json({
      errores: result.error.details.map((e) => ({
        atributo: e.path[0],
        error: e.message,
      })),
    });
  }
  req.body = result.value;
  next();
};

const checkBelongsTo = (Model, parentField, paramName) => {
    return async (req, res, next) => {
        try {
            const childId = req.params[paramName];
            const parentId = req.params.id;

            if (!mongoose.Types.ObjectId.isValid(childId)) {
                return res.status(400).json({
                    message: `El ID proporcionado no es válido.`
                });
            }

            const document = await Model.findOne({
                _id: childId,
                [parentField]: parentId
            });

            if (!document) {
                return res.status(404).json({
                    message: "El recurso solicitado no existe o no pertenece al elemento asociado."
                });
            }

            req.foundDocument = document;
            next();
        } catch (error) {
            next(error);
        }
    };
};

module.exports = checkBelongsTo;

module.exports = {
  validadorId,
  validatorIdParam,
  validatorExist,
  validatorExistInBody,
  validatorSchema,
  checkBelongsTo
};
