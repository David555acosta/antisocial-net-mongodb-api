require("dotenv").config();
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./swagger.json");
const { connectDB } = require("./db/connection");
const routes = require("./routes");
const { notFound, errorHandler } = require("./middlewares/errorHandler");

const PORT = process.env.PORT || 3000;
const app = express();

app.use(express.json());

// Documentación Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Rutas de tags
app.use("/redSocial/tag", routes.tagRoutes);

// Rutas de usuarios
app.use("/redSocial/users", routes.userRoutes);

// Rutas de followers
app.use("/redSocial/followers", routes.followerRoutes);

// Rutas para posts
app.use("/redSocial/posts", routes.postRoutes);

// Siempre al final: ruta inexistente y manejo central de errores
app.use(notFound);
app.use(errorHandler);

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () =>
      console.log(`La APP está escuchando en el puerto ${PORT}...`),
    );
  } catch (error) {
    console.error("No se pudo iniciar la aplicación:", error.message);
    process.exit(1);
  }
};

start();