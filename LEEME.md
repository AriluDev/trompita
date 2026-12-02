#ESTRUCTURA

mi-pwa/
│
├── docker-compose.yml
├── docker-compose.prod.yml
│
├── .env.example
├── .gitignore
│
├── docker/
│   ├── frontend/
│   │   └── Dockerfile
│   │
│   ├── backend/
│   │   └── Dockerfile
│   │
│   └── nginx/
│       └── default.conf
│
├── frontend/
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│
└── database/
    └── migrations/

#Cargar data
Crear un .env y poner dentro la info de .env.example

#ESTRUCTURA BACK
backend/
│
├── package.json
├── package-lock.json
│
└── src/
    ├── config/
    │   └── database.js
    │
    ├── routes/
    │   ├── auth.routes.js
    │   ├── productos.routes.js
    │   ├── categorias.routes.js
    │   ├── proveedores.routes.js
    │   ├── entradas.routes.js
    │   ├── salidas.routes.js
    │   └── inventario.routes.js
    │
    ├── controllers/
    │   ├── auth.controller.js
    │   ├── productos.controller.js
    │   ├── categorias.controller.js
    │   ├── proveedores.controller.js
    │   ├── entradas.controller.js
    │   ├── salidas.controller.js
    │   └── inventario.controller.js
    │
    ├── middlewares/
    │   ├── auth.middleware.js
    │   └── error.middleware.js
    │
    ├── services/
    │
    ├── app.js
    └── server.js
