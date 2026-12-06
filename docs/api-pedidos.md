## Prompt 1 · Modelo de datos

```
Rol: Sos un arquitecto de datos con experiencia en PostgreSQL.
Objetivo: Diseñar el modelo de datos de la API de pedidos de Feria Andina: cooperativas, productos y pedidos, con sus relaciones.
Contexto: Feria Andina es una plataforma donde cooperativas ofrecen productos y los compradores hacen pedidos. Cada producto tiene un precio y puede tener un descuento de 0 a 1 (como en calcularTotal del módulo 1). Stack: Node + Express + PostgreSQL. Nombres del dominio en español (cooperativa, producto, pedido). Todavía no hay código de la API.
Restricciones: solo lo necesario, y justificá cualquier tabla extra; indicá claves primarias y foráneas, tipos, NOT NULL, CHECK y cardinalidad; usá un tipo exacto para el dinero, no float; sin código de la API ni SQL de creación todavía.
Formato: una tabla por entidad (campo, tipo, restricciones), lista de relaciones con su cardinalidad, diagrama Mermaid (erDiagram) y lista de supuestos que debo confirmar.
```

## Prompt 2 · Contrato de endpoints

```
Rol: Sos un desarrollador backend senior que diseña APIs REST claras y consistentes.
Objetivo: Definir el contrato de los endpoints para crear un pedido, consultarlo y cambiar su estado.
Contexto: Feria Andina, API en Node + Express.
Restricciones: solo esos tres endpoints; nombres en español y coherentes con el modelo; un único formato de error para toda la API; el servidor calcula el total y toma precio y descuento del producto, el cliente no los envía; definí los estados del pedido y las transiciones permitidas; si hay que cambiar el modelo, avisalo.
Formato: Markdown con una sección por endpoint (método, ruta, body de ejemplo, respuesta exitosa y errores con código y body) y una tabla de transiciones de estado.
```

## Prompt 3 · Estructura en Express

```
Rol: Sos un desarrollador backend senior de Express con TypeScript.
Objetivo: Proponer la estructura de carpetas y archivos de la API de pedidos: rutas, controladores, servicios y validaciones.
Contexto: Carpeta /api de Feria Andina; seguí las reglas de AGENTS.md.
Restricciones: solo estructura y responsabilidades, sin código; una responsabilidad clara por capa; no agregues dependencias nuevas sin avisar, listalas aparte y no las instales; todo dentro de /api.
Formato: árbol de carpetas, una línea de responsabilidad por carpeta o archivo, flujo paso a paso de "crear pedido" por las capas y lista de dependencias propuestas.
```

## Prompt 4 · Validaciones y errores

```
Rol: Sos un desarrollador backend senior especializado en validación de datos y manejo de errores.
Objetivo: Definir qué se valida en cada endpoint y con qué código HTTP responde cuando algo falla.
Contexto: Feria Andina. En el módulo 1, calcularTotal lanzaba "Cantidad inválida" con cantidades negativas, pero aceptaba un descuento fuera de 0 a 1.
Restricciones: separá validaciones de formato y de negocio; cubrí cantidad inválida, descuento fuera de 0 a 1, pedido sin ítems, ids inexistentes y estado inválido; para cada una indicá cuándo falla, código HTTP y mensaje; mismo formato de error que el contrato; indicá en qué capa vive cada validación.
Formato: una tabla por endpoint (validación, cuándo falla, código HTTP, mensaje, capa) y, al final, lista de casos que no cubriste.
```
