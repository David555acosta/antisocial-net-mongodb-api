# UnaHur Anti-Social Net

Backend (API REST) de una red social migrado a MongoDB y Mongoose. Trabajo práctico de la UnaHur.

---

## Requisitos

- **Node.js LTS** (Express 5 exige como mínimo Node 18; se recomienda 20 o superior)
- **npm** (viene con Node)
- **Git**
- **MongoDB** (podés levantarlo con **Docker**, instalarlo localmente o usar **MongoDB Atlas**).
  > *Nota: El proyecto utiliza transacciones de Mongoose (`followers` y borrado de usuarios), por lo que la instancia de MongoDB debe correr en modo **Replica Set**.*

---

## Levantar el proyecto desde cero

### 1. Clonar el repositorio e ingresar a la carpeta

```bash
git clone https://gitea.unahur.edu.ar/Estrategia-de-persistencia-C2-2026/trabajo-practico-2-adjj.git
cd trabajo-practico-2-adjj
```

### 2. Instalar las dependencias

```bash
npm install
```

### 3. Levantar la base de datos MongoDB

Elegí una de las siguientes opciones:

**Opción A: Con Docker (recomendado)**
Levantá un contenedor de MongoDB configurado como Replica Set para habilitar las transacciones:

```bash
docker run -d --name mongo-redsocial -p 27017:27017 mongo:7 --replSet rs0
```

Iniciá el Replica Set por única vez:

```bash
docker exec -it mongo-redsocial mongosh --eval "rs.initiate()"
```

**Opción B: MongoDB local o MongoDB Atlas**
- Si usás **MongoDB Atlas**, copiá tu cadena de conexión `mongodb+srv://...`.
- Si usás **MongoDB instalado localmente**, asegurate de tener el servicio activo con Replica Set habilitado.

### 4. Crear el archivo `.env` en la raíz del proyecto

Creá un archivo `.env` con el siguiente contenido (verificá el nombre de la variable de conexión en `src/db/connection.js`, habitualmente `MONGO_URI`):

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/redSocial?replicaSet=rs0
COMMENT_MAX_AGE_MONTHS=6
```

| Variable | Descripción | Valor por defecto |
| :--- | :--- | :--- |
| `PORT` | Puerto en el que escucha el servidor | `3000` |
| `MONGO_URI` | Cadena de conexión a MongoDB (Docker, local o Atlas) | *(obligatoria)* |
| `COMMENT_MAX_AGE_MONTHS` | Antigüedad máxima, en meses, para que un comentario se muestre | `6` |

### 5. Iniciar el servidor

```bash
npm run dev
```

Si todo salió bien, la consola muestra:

```text
La APP está escuchando en el puerto 3000...
```

### 6. Verificar que funciona

```bash
curl http://localhost:3000/redSocial/users
```

Debe responder `[]` (o la lista de usuarios cargados en la base de datos).

> Ejecutá los comandos siempre desde la raíz del proyecto. Si cambiás el `.env`, reiniciá el servidor.

---

## Documentación y pruebas

- **Swagger UI:** Con el servidor levantado, abrí en el navegador `http://localhost:3000/api-docs`.
- **Postman:** En la carpeta `/postman` se encuentra el archivo `TpPersistencia-2.postman_collection.json` listo para importar y ejecutar todos los casos de prueba.