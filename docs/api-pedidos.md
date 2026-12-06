# API de pedidos · Feria Andina

Diseño para la clase en vivo 2. Stack: Node + Express + PostgreSQL.

## 1. Modelo de datos

### cooperativas

| Campo | Tipo | Restricciones |
|---|---|---|
| id | integer | PK, generado |
| nombre | text | NOT NULL, UNIQUE |
| localidad | text | |
| creada_en | timestamptz | NOT NULL, default now() |

### productos

| Campo | Tipo | Restricciones |
|---|---|---|
| id | integer | PK, generado |
| cooperativa_id | integer | FK a cooperativas, NOT NULL |
| nombre | text | NOT NULL |
| precio | numeric(10,2) | NOT NULL, CHECK (precio >= 0) |
| descuento | numeric(3,2) | NOT NULL, default 0, CHECK (descuento BETWEEN 0 AND 1) |

### pedidos

| Campo | Tipo | Restricciones |
|---|---|---|
| id | integer | PK, generado |
| cooperativa_id | integer | FK a cooperativas, NOT NULL |
| comprador_nombre | text | NOT NULL |
| comprador_contacto | text | NOT NULL |
| estado | text | NOT NULL, default 'pendiente', CHECK (estado IN ('pendiente','confirmado','entregado','cancelado')) |
| total | numeric(10,2) | NOT NULL, CHECK (total >= 0) |
| creado_en | timestamptz | NOT NULL, default now() |
| actualizado_en | timestamptz | NOT NULL, default now() |

### pedido_items

| Campo | Tipo | Restricciones |
|---|---|---|
| id | integer | PK, generado |
| pedido_id | integer | FK a pedidos, NOT NULL, ON DELETE CASCADE |
| producto_id | integer | FK a productos, NOT NULL |
| cantidad | integer | NOT NULL, CHECK (cantidad > 0) |
| precio_unitario | numeric(10,2) | NOT NULL, CHECK (precio_unitario >= 0). Precio del producto al comprar |
| descuento | numeric(3,2) | NOT NULL, default 0, CHECK (descuento BETWEEN 0 AND 1). Descuento al comprar |

Restricción extra: UNIQUE (pedido_id, producto_id).

### Relaciones

```mermaid
erDiagram
  COOPERATIVAS ||--o{ PRODUCTOS : ofrece
  COOPERATIVAS ||--o{ PEDIDOS : recibe
  PEDIDOS ||--|{ PEDIDO_ITEMS : contiene
  PRODUCTOS ||--o{ PEDIDO_ITEMS : "aparece en"
```

### Reglas del modelo

- Un pedido es de **una sola cooperativa**. Todos sus productos tienen que ser de esa cooperativa.
- El precio y el descuento se copian al ítem al comprar. Si el producto cambia después, el pedido no cambia.
- `total` = suma de `precio_unitario × cantidad × (1 − descuento)`, redondeada a 2 decimales (misma cuenta que `calcularTotal` del módulo 1).
- El comprador no tiene cuenta: se guardan nombre y contacto.
- El descuento lo define la cooperativa en el producto. El comprador no lo envía.

## 2. Contrato de endpoints

Base: `/api`. Todos los errores usan el mismo formato:

```json
{ "error": { "codigo": "VALIDACION", "mensaje": "Cantidad inválida" } }
```

Códigos: `VALIDACION` (400), `NO_ENCONTRADO` (404), `CONFLICTO` (409).

### POST /api/pedidos

Crea un pedido. Body:

```json
{
  "cooperativaId": 1,
  "comprador": { "nombre": "Ana Pérez", "contacto": "ana@mail.com" },
  "items": [{ "productoId": 10, "cantidad": 2 }]
}
```

Respuesta `201` con el header `Location: /api/pedidos/1`:

```json
{
  "id": 1,
  "cooperativaId": 1,
  "estado": "pendiente",
  "comprador": { "nombre": "Ana Pérez", "contacto": "ana@mail.com" },
  "items": [
    { "productoId": 10, "cantidad": 2, "precioUnitario": 19.99, "descuento": 0.15 }
  ],
  "total": 33.98,
  "creadoEn": "2026-12-04T21:00:00Z"
}
```

Errores: `400` datos inválidos, `404` cooperativa o producto inexistente.

### GET /api/pedidos/:id

Devuelve el pedido con el mismo formato de arriba (`200`).

Errores: `400` id inválido, `404` pedido inexistente.

### PATCH /api/pedidos/:id/estado

Cambia el estado. Body:

```json
{ "estado": "confirmado" }
```

Respuesta `200` con el pedido actualizado.

Errores: `400` estado inválido, `404` pedido inexistente, `409` transición no permitida.

### Transiciones de estado

| Desde | Hacia (permitido) |
|---|---|
| pendiente | confirmado, cancelado |
| confirmado | entregado, cancelado |
| entregado | ninguno |
| cancelado | ninguno |

## 3. Estructura en Express

```
api/
└── src/
    ├── app.ts
    ├── server.ts
    ├── routes/
    │   └── pedidos.routes.ts
    ├── controllers/
    │   └── pedidos.controller.ts
    ├── services/
    │   └── pedidos.service.ts
    ├── validations/
    │   └── pedidos.validations.ts
    ├── errors/
    │   └── errores.ts
    └── db/
        └── pool.ts
```

| Carpeta o archivo | Responsabilidad |
|---|---|
| app.ts | Crea la app Express, monta las rutas y el manejador de errores |
| server.ts | Levanta el servidor |
| routes/ | Define método y ruta, y llama al controlador |
| controllers/ | Traduce HTTP: lee la request y arma la respuesta |
| services/ | Reglas de negocio y acceso a la base |
| validations/ | Revisa la forma de los datos de entrada |
| errors/ | Errores propios y manejador central con el formato de error |
| db/ | Conexión a PostgreSQL |

### Flujo de "crear pedido"

1. La ruta `POST /api/pedidos` llama al controlador.
2. El controlador valida el body. Si falla, responde 400.
3. El controlador llama al servicio.
4. El servicio busca la cooperativa y los productos (404 si no existen) y revisa que sean de esa cooperativa (400 si no).
5. El servicio calcula el total y guarda el pedido y sus ítems en una transacción.
6. El controlador responde 201 con el pedido.
7. Cualquier error llega al manejador central, que arma el formato de error.

### Dependencias a aprobar antes de instalar

`express`, `pg`, `@types/express` y `@types/pg`. Las validaciones se escriben a mano, sin librería.

## 4. Validaciones y errores

### POST /api/pedidos

| Validación | Cuándo falla | HTTP | Mensaje | Capa |
|---|---|---|---|---|
| Body con cooperativaId, comprador e items | Falta alguno | 400 | Datos del pedido incompletos | validations |
| cooperativaId entero positivo | No lo es | 400 | Cooperativa inválida | validations |
| comprador.nombre y contacto con texto | Vacíos | 400 | Datos del comprador inválidos | validations |
| items con al menos un elemento | Lista vacía | 400 | El pedido no tiene productos | validations |
| cantidad entera mayor a 0 | Es 0, negativa o decimal | 400 | Cantidad inválida | validations |
| productoId sin repetir | Repetido en items | 400 | Producto repetido | validations |
| Cooperativa existe | No existe | 404 | Cooperativa no encontrada | services |
| Producto existe | No existe | 404 | Producto no encontrado | services |
| Producto es de la cooperativa | Es de otra | 400 | El producto no pertenece a la cooperativa | services |

### GET /api/pedidos/:id

| Validación | Cuándo falla | HTTP | Mensaje | Capa |
|---|---|---|---|---|
| id entero positivo | No lo es | 400 | Id inválido | validations |
| Pedido existe | No existe | 404 | Pedido no encontrado | services |

### PATCH /api/pedidos/:id/estado

| Validación | Cuándo falla | HTTP | Mensaje | Capa |
|---|---|---|---|---|
| id entero positivo | No lo es | 400 | Id inválido | validations |
| estado es uno de los cuatro | Otro valor | 400 | Estado inválido | validations |
| Pedido existe | No existe | 404 | Pedido no encontrado | services |
| Transición permitida | No está en la tabla | 409 | Transición de estado no permitida | services |

### Descuento

El cliente no envía el descuento: sale del producto. La base lo limita entre 0 y 1 con un CHECK. Así no se repite el caso borde del módulo 1, donde `calcularTotal` aceptaba un descuento de 1.5.

### Fuera de alcance (versión 1)

Stock, login, listado y paginación de pedidos, y pedidos duplicados por doble envío.
