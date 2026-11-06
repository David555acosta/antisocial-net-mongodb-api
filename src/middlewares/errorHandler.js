// 404 para rutas que no existen
const notFound = (req, res) => {
    res.status(404).json({ message: `La ruta ${req.method} ${req.originalUrl} no existe` });
};

// Manejo central de errores (en Express 5 también llegan los errores de funciones async)
const errorHandler = (err, req, res, next) => {
    if (err.type === 'entity.parse.failed')
        return res.status(400).json({ message: 'El cuerpo de la request no es un JSON válido' });
    if (err.name === 'CastError')
        return res.status(400).json({ message: `Valor inválido para ${err.path}: ${err.value}` });
    if (err.name === 'ValidationError')
        return res.status(400).json({
            errores: Object.values(err.errors).map(e => ({ atributo: e.path, error: e.message }))
        });
    if (err.code === 11000)
        return res.status(409).json({ message: `Ya existe un registro con ${JSON.stringify(err.keyValue)}` });
    console.error(err);
    res.status(500).json({ message: 'Error interno del servidor' });
};

module.exports = { notFound, errorHandler };
