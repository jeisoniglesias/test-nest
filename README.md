# RoboTech Backend — NestJS + TypeORM + MySQL

Backend completo para la tienda de robótica RoboTech. Construido con NestJS, TypeORM y MySQL.

---

## Requisitos

- Node.js >= 18
- MySQL >= 8.0
- npm >= 9

---

## Instalación

```bash
# 1. Instalar dependencias
npm install

# 2. Copiar variables de entorno
cp .env.example .env

# 3. Editar .env con tus credenciales de MySQL
#    DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_NAME, JWT_SECRET

# 4. Crear la base de datos en MySQL
mysql -u root -p -e "CREATE DATABASE robotech_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 5. Levantar el servidor (sincroniza tablas automáticamente en dev)
npm run start:dev

# 6. (Opcional) Cargar datos de muestra
npm run seed
```

---

## Variables de entorno (.env)

| Variable         | Descripción                        | Ejemplo              |
|------------------|------------------------------------|----------------------|
| `PORT`           | Puerto del servidor                | `3000`               |
| `NODE_ENV`       | Entorno                            | `development`        |
| `DB_HOST`        | Host MySQL                         | `localhost`          |
| `DB_PORT`        | Puerto MySQL                       | `3306`               |
| `DB_USERNAME`    | Usuario MySQL                      | `root`               |
| `DB_PASSWORD`    | Contraseña MySQL                   | `tu_password`        |
| `DB_NAME`        | Nombre de la base de datos         | `robotech_db`        |
| `JWT_SECRET`     | Secreto para firmar tokens JWT     | `cadena_muy_segura`  |
| `JWT_EXPIRES_IN` | Duración del token                 | `7d`                 |
| `FRONTEND_URL`   | URL del frontend Astro (CORS)      | `http://localhost:4321` |

---

## Endpoints de la API

### Auth — `/api/auth`
| Método | Ruta        | Descripción              | Auth |
|--------|-------------|--------------------------|------|
| POST   | `/register` | Registro de usuario      | No   |
| POST   | `/login`    | Login, devuelve JWT      | No   |
| GET    | `/profile`  | Perfil del usuario       | JWT  |

### Products — `/api/products`
| Método | Ruta                          | Descripción                        | Auth       |
|--------|-------------------------------|------------------------------------|------------|
| GET    | `/`                           | Listar con filtros y paginación    | No         |
| GET    | `/featured`                   | Productos destacados               | No         |
| GET    | `/top-rated`                  | Mejor valorados                    | No         |
| GET    | `/alerts`                     | Alertas de inventario bajo         | Admin      |
| GET    | `/:id`                        | Detalle de producto                | No         |
| POST   | `/`                           | Crear producto                     | Admin      |
| PATCH  | `/:id`                        | Actualizar producto                | Admin      |
| DELETE | `/:id`                        | Eliminar producto                  | Admin      |
| PATCH  | `/alerts/:id/acknowledge`     | Reconocer alerta                   | Admin      |

**Filtros disponibles en `GET /api/products`:**
```
?search=arduino&categoryId=uuid&minPrice=10&maxPrice=100
&minRating=4&sortBy=price_asc&page=1&limit=20
```
`sortBy` acepta: `name`, `price_asc`, `price_desc`, `rating`, `sales`, `newest`

### Categories — `/api/categories`
| Método | Ruta    | Auth  |
|--------|---------|-------|
| GET    | `/`     | No    |
| GET    | `/:id`  | No    |
| POST   | `/`     | Admin |
| PATCH  | `/:id`  | Admin |
| DELETE | `/:id`  | Admin |

### Cart — `/api/cart`
| Método | Ruta    | Descripción                  |
|--------|---------|------------------------------|
| GET    | `/`     | Ver carrito con totales       |
| POST   | `/`     | Agregar producto al carrito   |
| PATCH  | `/:id`  | Actualizar cantidad           |
| DELETE | `/:id`  | Eliminar ítem                 |

### Orders — `/api/orders`
| Método | Ruta              | Descripción                          | Auth            |
|--------|-------------------|--------------------------------------|-----------------|
| POST   | `/checkout`       | Crear orden desde el carrito         | JWT             |
| GET    | `/my-orders`      | Mis órdenes                          | JWT             |
| GET    | `/`               | Todas las órdenes                    | Admin/Manager   |
| GET    | `/:id`            | Detalle de orden                     | JWT             |
| PATCH  | `/:id/status`     | Cambiar estado                       | Admin           |

### Reviews — `/api/reviews`
| Método | Ruta            | Descripción                          | Auth |
|--------|-----------------|--------------------------------------|------|
| GET    | `/:productId`   | Reviews de un producto               | No   |
| POST   | `/:productId`   | Crear review                         | JWT  |
| DELETE | `/:id`          | Eliminar review propia               | JWT  |

### Reports — `/api/reports`
| Método | Ruta                  | Descripción                       | Auth            |
|--------|-----------------------|-----------------------------------|-----------------|
| GET    | `/overview`           | Totales: revenue, órdenes, etc.   | Admin/Manager   |
| GET    | `/top-products`       | Productos más vendidos            | Admin/Manager   |
| GET    | `/recent-orders`      | Órdenes recientes                 | Admin/Manager   |
| GET    | `/orders-by-status`   | Órdenes agrupadas por estado      | Admin/Manager   |
| GET    | `/revenue-by-month`   | Revenue mensual (últimos 12 meses)| Admin/Manager   |
| GET    | `/top-categories`     | Categorías más vendidas           | Admin/Manager   |
| GET    | `/low-stock`          | Productos con stock bajo          | Admin/Manager   |
| GET    | `/insights`           | Todos los reportes en una llamada | Admin/Manager   |

### Users — `/api/users` (solo SuperAdmin)
| Método | Ruta                    | Descripción               |
|--------|-------------------------|---------------------------|
| GET    | `/`                     | Todos los usuarios        |
| GET    | `/stats`                | Estadísticas de usuarios  |
| GET    | `/:id`                  | Detalle de usuario        |
| PATCH  | `/:id`                  | Actualizar usuario        |
| DELETE | `/:id`                  | Eliminar usuario          |
| POST   | `/:id/roles`            | Asignar rol               |
| DELETE | `/:id/roles/:role`      | Quitar rol                |

---

## Roles y permisos

| Rol           | Descripción                                              |
|---------------|----------------------------------------------------------|
| `customer`    | Navegar, comprar y reseñar productos                     |
| `admin`       | CRUD de productos, categorías y gestión de inventario    |
| `manager`     | Ver reportes y analytics                                 |
| `super_admin` | Gestión de usuarios y acceso completo al sistema         |

---

## Usuarios de prueba (después de ejecutar seed)

| Email                       | Contraseña    | Roles                              |
|-----------------------------|---------------|------------------------------------|
| customer@robotech.com       | password123   | customer                           |
| admin@robotech.com          | password123   | customer, admin                    |
| manager@robotech.com        | password123   | customer, manager                  |
| superadmin@robotech.com     | password123   | customer, admin, manager, super_admin |

---

## Estructura del proyecto

```
src/
├── main.ts                    # Punto de entrada
├── app.module.ts              # Módulo raíz
├── auth/                      # Autenticación JWT
│   ├── auth.module.ts
│   ├── auth.service.ts
│   ├── auth.controller.ts
│   ├── jwt.strategy.ts
│   └── dto/auth.dto.ts
├── users/                     # Gestión de usuarios (SuperAdmin)
├── products/                  # Catálogo con filtros y alertas
├── categories/                # Categorías de productos
├── cart/                      # Carrito de compras
├── orders/                    # Órdenes y checkout transaccional
├── reviews/                   # Reseñas con recálculo automático de rating
├── reports/                   # Analytics y reportes
├── common/
│   ├── decorators/            # @Roles(), @GetUser()
│   └── guards/                # JwtAuthGuard, RolesGuard
└── database/
    └── seed.ts                # Datos de muestra
```

---

## Características técnicas

- **Checkout transaccional**: usa `DataSource.transaction()` para garantizar que el stock, las ventas y el carrito se actualicen de forma atómica.
- **Filtros avanzados**: QueryBuilder con soporte para búsqueda de texto, rango de precios, rating mínimo, categoría y múltiples opciones de ordenamiento.
- **Alertas de inventario**: se generan automáticamente cuando el stock de un producto cae por debajo del umbral definido.
- **Rating automático**: cada vez que se crea o elimina una reseña, el rating promedio del producto se recalcula.
- **Guards por capas**: `JwtAuthGuard` valida el token, `RolesGuard` verifica los permisos según el rol del usuario.
- **Paginación**: todos los listados soportan `page` y `limit` como query params.
