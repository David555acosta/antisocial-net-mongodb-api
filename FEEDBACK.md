# Feedback del Trabajo Práctico 2

**Equipo:** ADJJ — `trabajo-practico-2-adjj`

> 📌 **Rama corregida:** `origin/feature/migrate-post` (último commit `b98a39a`). La rama `main` solo tiene el commit inicial de la cátedra. Todas las ubicaciones de este documento se refieren a esa rama.

## Integrantes

| Usuario / email de Git | Alumno | Commits | Líneas (+/-) | % aporte |
|---|---|---|---|---|
| `David Acosta` <davidisrraelacostaz.9@gmail.com> + `David555acosta` (noreply de GitHub) | ACOSTA ZOLABARRIETA, David Isrrael | 15 (2 merges) | 1844 | **46,0 %** |
| `Alan Gonzalez` <alanagustin724@gmail.com> | GONZALEZ, Alan Agustin | 3 | 1724 | **24,0 %** |
| `jonicoke` <cokejonathang@gmail.com> + `JONATHAN JORGE GIACOMINI` <joniyale13@gmail.com> | GIACOMINI, Jonathan Jorge | 9 | 662 | **22,7 %** |
| `joaquin cacciatore` <jcacciatore@skyloom.co> | CACCIATORE, Joaquín Mateo | 2 | 359 | **7,4 %** |

**Cómo se calculó:** sobre la rama corregida, 50 % la proporción de commits y 50 % la proporción de líneas agregadas + eliminadas, sin contar `package-lock.json`, las imágenes ni el commit inicial de la cátedra (29 commits y 4589 líneas).

- ✅ Los **cuatro integrantes** tienen commits.
- ℹ️ **Joaquín tiene aportes en ramas que no llegaron a la rama entregada**: cuatro commits en `mongo_instalation_and_migrate` y `test_merge` (algunos como `joaquincacciatore`). Si se cuentan todas las ramas, su aporte sube a cerca del 19 %. Parte de ese trabajo (el router de comentarios) llegó, pero nunca se montó en la aplicación. Por eso es tan importante integrar todo antes de entregar: lo que no está en la rama entregada no se puede evaluar. Además, commiteó con un email laboral, y lo asignamos por el nombre.
- ℹ️ Los commits de `jonicoke` <cokejonathang@gmail.com> los asignamos a Jonathan Giacomini por el nombre de usuario, igual que en el TP1, porque ese email no figura en la lista del curso. **Por favor, confírmennos si es correcto.**
- ⚖️ El aporte sigue concentrado en una persona, como en el TP1. Buena parte de las líneas de Alan son el Swagger y la colección, que también son un aporte valioso. Les sugerimos repartir por funcionalidad completa (modelo + rutas + validaciones + pruebas).

---

## Resumen General

Equipo, antes que nada, un dato importante: **el trabajo se corrigió sobre la rama `feature/migrate-post`**, porque `main` solo tiene el commit inicial de la cátedra. La entrega es lo que está en la rama principal: la próxima vez, asegúrense de integrar todo en `main` antes de la fecha.

Dicho esto, hay cosas muy bien hechas 👏. Los **validadores genéricos** (`validatorIdParam` para uno o varios parámetros, `validatorExist`, `validatorExistInBody`, `checkBelongsTo` y un `validatorSchema` que evita el 500 cuando no llega el body) están entre los mejores del curso. El **bonus de followers** usa **transacciones** para que los dos lados de la relación queden siempre consistentes, que es justamente un tema de la materia. Los errores salen en JSON con códigos correctos y el `nickName` duplicado ahora responde 409.

Sin embargo, varios requisitos centrales del MVP no están cumplidos. La regla de los X meses no funciona y faltan los endpoints de imágenes y tags (al crear un post con tags, además, se crean tags incorrectos). La descripción sigue siendo opcional y los borrados dejan documentos huérfanos. Tampoco está la justificación del modelo documental, que es el eje de este TP. La buena noticia es que **varias piezas ya están escritas y solo falta conectarlas**.

---

## Fortalezas

1. **Validadores genéricos muy bien pensados** 🧩
   `src/middlewares/generalValidators/validators.js`: `validatorIdParam(params)` acepta un nombre o una lista (`["id", "postId", "commentId"]`), y usa `isObjectIdOrHexString`, con un comentario que explica por qué `isValidObjectId` no alcanza. `validatorExist` y `validatorExistInBody` separan el 400 del 404. `checkBelongsTo(Model, parentField, ...)` impide editar o borrar el post de otro usuario cambiando la URL (probado: 404). Es el patrón `validarById(Model)` de clase, bien extendido.

2. **Body ausente controlado** ✅
   `validatorSchema` valida `req.body ?? {}`, así que un POST o PUT sin body responde 400 y no 500. Con Express 5 es un detalle que muchos equipos pasaron por alto.

3. **Followers con transacciones** ⭐
   `src/controllers/followerController.js:51-67, 84-100` actualiza `following` de uno y `followers` del otro dentro de `mongoose.connection.transaction`, así nunca queda una mitad de la relación. El borrado de usuario limpia ambos arrays también en una transacción (`userController.js:89`). Joi impide seguirse a sí mismo con `Joi.ref` (`follower.schema.js:13-17`), y la API responde 409 si ya lo sigue y 404 si no existe.

4. **Errores en JSON y contrato del TP1** 🛡️
   `src/middlewares/errorHandler.js`: JSON mal formado → 400, `CastError`/`ValidationError` → 400, duplicado → 409, ruta inexistente → 404 en JSON (en el TP1 salía HTML con el stack). Además, `src/db/connection.js:3-8` devuelve `id` en lugar de `_id`, para que quien consume la API no note el cambio de base.

5. **Configuración de X meses robusta (lista para usar)** ⚙️
   `src/config/comments.js` lee `COMMENT_MAX_AGE_MONTHS` con default, acepta 0, descarta valores inválidos y evita el desborde de fin de mes. Y si falta `MONGO_URI`, la app termina con un mensaje claro (`src/db/connection.js:11-12`).

---

## Observaciones

### Funcionalidad

### La regla de los X meses no se aplica

**Estado**
❌

**Severidad**
🔴

**Ubicación**
`src/db/models/post.js:13-29` (`commentSchema`), `src/controllers/commentController.js:6`, `src/utils/comentarios.js:5`, `src/controllers/postController.js:17-52`, `src/config/comments.js`.

**Descripción**
Los filtros usan `c.isVisible`, pero ese virtual no existe en `commentSchema` (vale `undefined`), y además están en código que ninguna ruta montada usa. `GET /redSocial/posts/:id` y `GET /redSocial/posts/:id/comments` devuelven todos los comentarios: con un comentario de 2020 y otro de hace 3 meses, y X = 6, 1 o 0, siempre se ven los dos. Mientras tanto, `config/comments.js`, que resuelve muy bien el cálculo, no se importa en ningún lado.

**Impacto**
Es una regla de negocio central del enunciado. En el TP1 la tenían muy bien resuelta, y se perdió en la migración.

**Recomendación**
Conectar las piezas que ya tienen:

```js
// src/db/models/post.js
const { commentCutoff } = require('../../config/comments');
commentSchema.virtual('isVisible').get(function () {
  return this.created_at >= commentCutoff();
});

// postController.getPostById / getPostComments
const data = post.toJSON();
data.comentarios = post.comentarios.filter((c) => c.isVisible);
```

### Faltan los endpoints de imágenes y tags, y asignar tags al crear un post los corrompe

**Estado**
❌

**Severidad**
🔴

**Ubicación**
`src/routes/postRoutes.js`, `src/routes/userRoutes.js:100-123`, `src/controllers/postController.js:56-112`, `src/schemas/post.schema.js:42-47`.

**Descripción**
- No hay endpoints para agregar o quitar una imagen ni para asignar o quitar un tag. Solo se pueden mandar al crear el post o reemplazando el array completo con `PUT`, que además pasa `req.body` directo a `findByIdAndUpdate` y acepta `tags` inexistentes.
- Joi exige que `tags` sean ObjectIds, pero `createPost` los trata como **nombres**: busca `Tag.findOne({ description: <id> })`, no lo encuentra y crea un tag nuevo cuyo nombre es el id. Con `"tags": ["futbol"]`, Joi responde 400. **Hoy no hay forma de asociar correctamente un tag existente.**

**Impacto**
El enunciado pide expresamente operar sobre las relaciones (agregar o quitar imágenes, asociar etiquetas) y no asociar tags inexistentes. Además, hoy la base se llena de tags basura.

**Recomendación**
Tomar los ids como ids, validar que existan y agregar las rutas de relación con los middlewares que ya tienen:

```js
// createPost
const unicos = [...new Set(tags ?? [])];
if (await Tag.countDocuments({ _id: { $in: unicos } }) !== unicos.length) {
  return res.status(404).json({ message: 'Alguno de los tags no existe' });
}

// postRoutes.js
router.post('/:id/tags/:tagId', validatorIdParam(['id', 'tagId']), validatorExist(Post),
  validatorExist(Tag, 'tagId'), postController.addTag);   // $addToSet → 201
router.delete('/:id/tags/:tagId', ...);                   // $pull → 204 (404 si no estaba)
router.post('/:id/images', ...);                          // $push: { post_images: { url } }
router.delete('/:id/images/:imageId', ...);
```

Para quitar una imagen por id, saquen `_id: false` de `postImageSchema`.

### Reglas del post sin cumplir: descripción opcional y dueño modificable

**Estado**
❌

**Severidad**
🔴

**Ubicación**
`src/db/models/post.js:33-44`, `src/schemas/post.schema.js:18-25`, `src/controllers/postController.js:98-112`.

**Descripción**
- La descripción es `required: false` en el modelo y `.allow('', null)` en Joi: un post con `{}`, con `{"description": null}` o sin body se crea con 201. Es la misma observación que en el TP1.
- El schema acepta `userId` y el `PUT` lo aplica sin validar: probado, un post puede pasar a otro usuario o a un `userId` inexistente.

**Impacto**
"Toda publicación tiene obligatoriamente una descripción" es una regla explícita del enunciado. Y un post que apunta a un usuario inexistente rompe la integridad que la aplicación tiene que garantizar.

**Recomendación**
Exigirla en las dos capas y usar un schema de edición que solo permita lo editable:

```js
// post.js
description: { type: String, required: [true, 'La descripción es obligatoria'], trim: true, minlength: 1 },
// post.schema.js
const description = Joi.string().trim().min(1).max(500).required().messages({ ... });
const schemaPostUpdate = Joi.object({ description }).unknown(false);
```

### Recursos inexistentes y comentarios sin integridad referencial

**Estado**
⚠️

**Severidad**
🔴

**Ubicación**
`src/routes/postRoutes.js` (GET sin `validatorExist`), `src/routes/userRoutes.js:127-151`, `src/controllers/commentController.js:14-34`.

**Descripción**
El 400 por ObjectId inválido funciona en todas las rutas ✅, pero falta el 404 en varias:
- `GET /redSocial/posts/<inexistente>` → **200 `{"post": null}`**, y `/author` y `/comments` → **500**.
- Al comentar, el autor sale del body sin validar: un `userId` inexistente crea el comentario (201).
- `PUT` de un comentario inexistente → **500**, `DELETE` → 200 "eliminado". Y un usuario puede editar el comentario de otro cambiando el id de la URL.

Lo curioso es que **la versión correcta ya existe**: `src/routes/commentRoutes.js` usa `validatorExistInBody(User, 'userId')`, `validatorCommentExist` y `schemaCommentUpdate`, pero ese router nunca se montó en `main.js`.

**Impacto**
MongoDB no controla la integridad referencial, así que es responsabilidad de la aplicación. Hoy se pueden crear comentarios de usuarios que no existen, y los errores del cliente salen como 200 o 500.

**Recomendación**
Agregar `validatorExist(Post)` a los GET de posts, exportar y montar el router de comentarios (`app.use('/redSocial/posts/:postId/comments', routes.commentRoutes)`, ya usa `mergeParams`) y quitar las rutas duplicadas de `userRoutes.js`. Si mantienen las rutas bajo `/users/:id/...`, tomen el autor de la URL y verifiquen que el comentario exista y sea de ese usuario.

### Modelado

### Modelado documental: buena base, pero sin justificar

**Estado**
⚠️

**Severidad**
🟠

**Ubicación**
`src/db/models/post.js:4-63`, `src/db/models/user.js:26-35`, `Diagrama_modelo_documental.png`.

**Descripción**
Lo bien resuelto ✅: imágenes **embebidas** (pertenecen a un solo post y se leen con él), autor **referenciado**, tags como **array de referencias** con `Tag.description` único, followers como arrays de referencias e índice único de `nickName`.

Lo mejorable:
- Los comentarios están **embebidos** en el post. Es una decisión válida, pero el enunciado pide considerarla: un post puede acumular muchos (el documento crece sin límite, con un máximo de 16 MB), hay que filtrarlos por fecha y, al borrar un usuario, sus comentarios quedan repartidos en posts ajenos. No hay justificación de esta ni de las otras decisiones.
- El diagrama tiene estilo relacional (`varchar`, `timestamp`), no muestra la relación con Tag ni lo embebido, y marca la descripción como `NN` cuando el código la deja opcional.

**Impacto**
La justificación del modelo es el entregable central de este TP. Sin ella no sabemos si embeber los comentarios fue una decisión pensada.

**Recomendación**
Agregar al README una tabla por relación: estrategia, cómo se consulta, cómo crece y qué pasa al borrar. Si mantienen los comentarios embebidos, explíquenlo. Si no, una colección `comments` con `postId` y `userId` simplifica el filtro (`Comment.find({ postId, created_at: { $gte: corte } })`) y el borrado. Rehagan el diagrama mostrando colecciones, campos, lo embebido y las referencias.

### Borrados que dejan documentos huérfanos

**Estado**
❌

**Severidad**
🔴

**Ubicación**
`src/controllers/userController.js:82-111` (comentario "Pendiente: coordinar el borrado de Posts y Comments"), `src/controllers/tagController.js:20-23`.

**Descripción**
Borrar un usuario limpia los followers, pero deja sus posts y sus comentarios en posts ajenos (aparecen con `userId: null`). Borrar un tag asignado deja la referencia en `posts.tags` (verificado en Mongo).

**Impacto**
El enunciado pregunta explícitamente qué pasa con comentarios, imágenes y etiquetas al borrar un post o un usuario. Hoy quedan referencias a documentos que no existen.

**Recomendación**
La transacción de `deleteUserById` ya está armada: solo falta sumar lo pendiente.

```js
await mongoose.connection.transaction(async (session) => {
  await Post.deleteMany({ userId: id }, { session });
  await Post.updateMany({}, { $pull: { comentarios: { userId: id } } }, { session });
  await User.updateMany({}, { $pull: { followers: id, following: id } }, { session });
  await User.findByIdAndDelete(id, { session });
});
// deleteTag
await Post.updateMany({ tags: id }, { $pull: { tags: id } });
```

### Configuración y entrega

### La entrega no está integrada en `main`

**Estado**
❌

**Severidad**
🟠

**Ubicación**
Ramas `main`, `origin/feature/migrate-post`, `origin/mongo_instalation_and_migrate`, `origin/test_merge`; `src/routes/commentRoutes.js`, `src/utils/comentarios.js`, `src/controllers/postController.js:9, 130-158`.

**Descripción**
`main` solo tiene el commit inicial de la cátedra. Todo el trabajo está en `feature/migrate-post`, que nunca se mergeó, y hay dos ramas más con aportes que no llegaron a ninguna parte. Hay más síntomas de una integración incompleta: el `.env.example` se agregó dos veces y se perdió las dos veces al resolver conflictos, el router de comentarios y los helpers de visibilidad no se usan, `addCommentToUserPost` usa campos (`comments`, `content`) que no existen en el modelo, y `getAllPost` proyecta `comments` cuando el campo se llama `comentarios`.

**Impacto**
Lo entregado es lo que está en la rama principal. En un equipo real, lo que no está integrado no existe para los demás: no se despliega, no se prueba y se pierde.

**Recomendación**
Mergear `feature/migrate-post` en `main` con un Pull Request, cerrar las ramas que no se van a usar, borrar el código que no participa y volver a agregar el `.env.example` (`PORT`, `MONGO_URI`, `COMMENT_MAX_AGE_MONTHS`). Al resolver un conflicto, revisen con `git diff --staged` qué se está borrando antes de commitear.

### `docker-compose.yml` sin replica set para las transacciones

**Estado**
❓

**Severidad**
🟠

**Ubicación**
`docker-compose.yml`; `src/controllers/followerController.js:51, 84`; `src/controllers/userController.js:89`.

**Descripción**
Las transacciones necesitan un replica set. `instrucciones_del_proyecto.md` lo explica bien, pero el `docker-compose.yml` levanta Mongo en modo standalone. No lo verificamos con su compose (probamos con un Mongo en replica set, donde funciona), pero con un servidor standalone MongoDB rechaza las transacciones, y seguir, dejar de seguir y borrar un usuario responderían 500.

**Recomendación**
Agregar `command: ["--replSet", "rs0", "--bind_ip_all"]` al servicio y ejecutar una vez `rs.initiate()`, o aclarar en las instrucciones que el compose no sirve para esas rutas.

### Cuidado con las dependencias: `mongose` en `package.json`

**Estado**
⚠️

**Severidad**
🟡

**Ubicación**
`package.json:21`; además, el archivo `"s\357\200\223"` en la raíz y `.gitIgnore`.

**Descripción**
Además de `mongoose`, el proyecto declara `"mongose": "^0.0.2-security"`. Seguramente quedó de un `npm install` con un error de tipeo. Ese nombre es un paquete que npm vació y dejó como *placeholder de seguridad*: es lo que hace cuando alguien publica un paquete malicioso con un nombre parecido a uno popular (**typosquatting**), para que nadie lo instale por error. Hoy no ejecuta nada (solo trae un `README` y un `package.json`). Pero si ese nombre hubiera sido un paquete malicioso activo, su código se habría ejecutado en sus máquinas al instalar.

También hay un archivo versionado por error en la raíz (`"s\357\200\223"`, que parece la salida de un `git branch`), y el `.gitIgnore` con mayúscula no se reconoce en Linux.

**Impacto**
Las dependencias son código de terceros que se ejecuta con los mismos permisos que el proyecto. Revisar qué se agrega a `package.json` es un hábito que vale la pena incorporar.

**Recomendación**
`npm uninstall mongose`, revisar el diff de `package.json` antes de cada commit, `git rm` del archivo basura y `git mv .gitIgnore .gitignore`.

### Documentación

### README, Swagger y colección

**Estado**
⚠️

**Severidad**
🟠

**Ubicación**
`README.md`, `instrucciones_del_proyecto.md`, `src/swagger.json`, `postman/TpPersistencia-2.postman_collection.json`.

**Descripción**
- `README.md` sigue siendo el enunciado. Las instrucciones reales están en `instrucciones_del_proyecto.md` y son claras (incluyen el replica set) 👍, pero no tienen la justificación del modelo.
- La especificación se sirve en `/api-docs` ✅, pero es **JSON** y el enunciado pide **YAML**. Además, documenta la descripción como opcional, no incluye `tags` en el body del post ni el 404 de `GET /posts/{id}`.
- La colección tiene 41 requests, unos 16 de error 👍. Pero usa ids fijos de su base, sin scripts que capturen los ids creados, y no cubre tags de post ni imágenes.
- Detalles de Joi: la URL de imagen acepta `ftp://`, hay mensajes en inglés (`"admin" is not allowed`) y `Humor`/`humor` se crean como tags distintos.

**Recomendación**
Llevar las instrucciones al `README.md` con la justificación del modelo y la URL de Swagger, pasar la especificación a `swagger.yaml`, y en la colección guardar los ids creados en variables (`pm.collectionVariables.set('userId', pm.response.json().id)`) para que corra en una base vacía. En Joi: `.uri({ scheme: ['http', 'https'] })`, mensajes `object.unknown` y `lowercase: true` en el tag.

---

## Evolución respecto del TP1

**Corrigieron** 💪
- ✅ `nickName` duplicado → 409 (antes 500).
- ✅ JSON mal formado → 400 y ruta inexistente → 404, en JSON (antes HTML con stack).
- ✅ Body ausente → 400 gracias a `req.body ?? {}`.
- ✅ La base ya no se borra al arrancar, y borrar un usuario ya no exige body.
- ✅ Hay diagrama (faltaba el DER) y la colección tiene casos de error.

**Se repite** 🔁
- Descripción del post opcional.
- Relaciones del body sin validar (ahora el `userId` del comentario y el `userId`/`tags` del PUT del post).
- `README.md` con el enunciado y las instrucciones en otro archivo; colección con ids fijos.

**Se perdió en la migración** ⚠️
En el TP1 tenían resueltos el virtual de visibilidad y los endpoints de tags y de imágenes. En este TP no llegaron a la rama entregada. Vale la pena recuperarlos: el conocimiento ya lo tienen.

---

## Pruebas realizadas

Probamos la rama `feature/migrate-post` en una copia aparte del repositorio: `npm install`, `.env` con `PORT=3210`, `MONGO_URI` a un MongoDB de prueba en replica set y `COMMENT_MAX_AGE_MONTHS=6`, y `npm start`. Para la regla de X meses insertamos directamente en Mongo dos comentarios en un post: uno de 2020 y otro de hace 3 meses.

| Caso | Resultado |
|---|---|
| Arranque sin `MONGO_URI` | Termina con mensaje claro ✅ |
| Usuario: crear / duplicado / `{}` / sin body / campo extra | 201 / 409 / 400 / 400 / 400 ✅ |
| Usuarios y tags con id `abc` / inexistente | 400 / 404 ✅ |
| Tag: crear / duplicado / PUT sin body | 201 / 409 / 400 ✅ |
| Post con descripción `""` / usuario inexistente / URL inválida | 400 / 404 / 400 ✅ |
| Editar o borrar el post de otro usuario por URL | 404 ✅ |
| Comentar post inexistente / texto vacío / sin body | 404 / 400 / 400 ✅ |
| Follow / repetido / a sí mismo / inexistente / unfollow no seguido | 201 / 409 / 400 / 404 / 404 ✅ |
| JSON mal formado / ruta inexistente / `/api-docs/` | 400 JSON / 404 JSON / 200 ✅ |

**Errores encontrados ❌**

1. Asignar un tag existente al crear un post crea un tag nuevo
```bash
curl -X POST http://localhost:3210/redSocial/users/<U1>/posts -H 'Content-Type: application/json' \
  -d '{"description":"hola mundo","tags":["<id del tag humor>"]}'
# HTTP 201  {..., "tags":["<id nuevo>"]}   → en Mongo: { _id: <id nuevo>, description: "<id del tag humor>" }
```
Esperado: 201 con el tag `humor` asociado (o 404 si no existe).

2. Post sin descripción (también con `{"description":null}` y sin body)
```bash
curl -X POST http://localhost:3210/redSocial/users/<U1>/posts -H 'Content-Type: application/json' -d '{}'
# HTTP 201  {"message":"Publicación creada con éxito","post":{...sin description...}}
```
Esperado: 400 "La descripción es obligatoria".

3. Comentarios vencidos visibles (con X = 6, 1 y 0)
```bash
curl http://localhost:3210/redSocial/posts/<P>/comments
# HTTP 200  {"total":2,"comments":[{..."created_at":"2020-..."}, {...hace 3 meses...}]}
```
Esperado: ocultar el de 2020 con X=6, y ambos con X=0.

4. Post inexistente
```bash
curl http://localhost:3210/redSocial/posts/000000000000000000000000
# HTTP 200  {"post":null}
curl http://localhost:3210/redSocial/posts/000000000000000000000000/author
# HTTP 500   (también /comments)
```
Esperado: 404.

5. Cambiar el dueño de un post a un usuario inexistente
```bash
curl -X PUT http://localhost:3210/redSocial/users/<U1>/posts/<P1> -H 'Content-Type: application/json' \
  -d '{"userId":"000000000000000000000000"}'
# HTTP 200  {"message":"Publicación actualizada con éxito","post":{..."userId":"000000000000000000000000"}}
```
Esperado: 400 (campo no editable).

6. Comentario con autor inexistente
```bash
curl -X POST http://localhost:3210/redSocial/users/<U1>/posts/<P2>/comments -H 'Content-Type: application/json' \
  -d '{"description":"x","userId":"000000000000000000000000"}'
# HTTP 201
```
Esperado: 404.

7. Comentario inexistente o ajeno
```bash
curl -X PUT http://localhost:3210/redSocial/users/<U1>/posts/<P2>/comments/000000000000000000000000 \
  -H 'Content-Type: application/json' -d '{"description":"x","userId":"<U1>"}'
# HTTP 500   (TypeError: Cannot set properties of null (setting 'description'))
curl -X DELETE http://localhost:3210/redSocial/users/<U1>/posts/<P2>/comments/000000000000000000000000
# HTTP 200  {"message":"Comentario eliminado correctamente"}
```
Esperado: 404. Además, `PUT /users/<U2>/posts/<P2>/comments/<comentario de U1>` responde 200: un usuario edita el comentario de otro.

8. Borrados que dejan huérfanos
```bash
curl -X DELETE http://localhost:3210/redSocial/users/<U1>
# HTTP 200   → quedan sus 4 posts y su comentario en un post ajeno (con "userId": null)
curl -X DELETE http://localhost:3210/redSocial/tag/<tag asignado>
# HTTP 204   → el post sigue teniendo el id del tag en "tags"
```
Esperado: que no queden referencias a documentos borrados.

---

## Conclusión

Equipo, este TP quedó a mitad de camino, pero con una base que vale mucho 💙. Los validadores genéricos están entre los mejor diseñados del curso, el manejo de errores mejoró muchísimo respecto del TP1 y los followers con transacciones muestran que entendieron que en una base documental la consistencia la tiene que cuidar la aplicación.

Lo que falta es, sobre todo, **integrar y conectar**: mergear en `main`, montar el router de comentarios que ya escribieron, usar `config/comments.js` en un virtual, sumar las rutas de imágenes y tags con los middlewares que ya tienen y completar el "Pendiente" del borrado de usuarios. Con eso, y un README que cuente por qué modelaron así, el proyecto da un salto enorme. Repártanse esas tareas y cierren cada una con su prueba en la colección.

¡Ánimo, que las herramientas ya las tienen! 🚀
