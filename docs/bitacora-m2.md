# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada

Copilot - Modo Agente

## Cadena de prompts

### Paso 1 · Modelo de datos
- Prompt:

```
Rol: Sos un arquitecto de datos con experiencia en PostgreSQL.
Objetivo: Diseñar el modelo de datos de la API de pedidos de Feria Andina: cooperativas, productos y pedidos, con sus relaciones.
Contexto: Feria Andina es una plataforma donde cooperativas ofrecen productos y los compradores hacen pedidos. Cada producto tiene un precio y puede tener un descuento de 0 a 1 (como en calcularTotal del módulo 1). Stack: Node + Express + PostgreSQL. Nombres del dominio en español (cooperativa, producto, pedido). Todavía no hay código de la API.
Restricciones: solo lo necesario, y justificá cualquier tabla extra; indicá claves primarias y foráneas, tipos, NOT NULL, CHECK y cardinalidad; usá un tipo exacto para el dinero, no float; sin código de la API ni SQL de creación todavía.
Formato: una tabla por entidad (campo, tipo, restricciones), lista de relaciones con su cardinalidad, diagrama Mermaid (erDiagram) y lista de supuestos que debo confirmar.
```

- Qué revisé: Que los ítems guarden el precio y el descuento del momento de la compra, que el dinero use `numeric` y no `float`, y cada supuesto de la lista que dejó la IA.
- Qué corregí y por qué: Reemplacé el marcador del Contexto por una descripción real de la app y agregué que cada producto puede tener un descuento de 0 a 1, como en `calcularTotal`. Sin ese dato, el modelo no tenía de dónde sacar el descuento de cada ítem. También pasé el prompt al formato de la consigna: cinco partes, una línea cada una.

### Paso 2 · Contrato de endpoints
- Prompt:

```
Rol: Sos un desarrollador backend senior que diseña APIs REST claras y consistentes.
Objetivo: Definir el contrato de los endpoints para crear un pedido, consultarlo y cambiar su estado.
Contexto: Feria Andina, API en Node + Express. Modelo de datos aprobado: [pegá acá el modelo aprobado del paso 1].
Restricciones: solo esos tres endpoints; nombres en español y coherentes con el modelo; un único formato de error para toda la API; el servidor calcula el total y toma precio y descuento del producto, el cliente no los envía; definí los estados del pedido y las transiciones permitidas; si hay que cambiar el modelo, avisalo.
Formato: Markdown con una sección por endpoint (método, ruta, body de ejemplo, respuesta exitosa y errores con código y body) y una tabla de transiciones de estado.
```

- Qué revisé: Que crear devuelva 201, que cambiar el estado use PATCH, que el total lo calcule el servidor y que cada campo del contrato exista en el modelo del paso 1.
- Qué corregí y por qué: Ajusté la restricción del total: el servidor no solo calcula el total, también toma el precio y el descuento del producto, y el cliente no los envía. Si el cliente pudiera mandar el descuento, cualquiera podría ponerse un 100% de descuento. También pasé el prompt al formato de la consigna.

### Paso 3 · Estructura en Express
- Prompt:

```
Rol: Sos un desarrollador backend senior de Express con TypeScript.
Objetivo: Proponer la estructura de carpetas y archivos de la API de pedidos: rutas, controladores, servicios y validaciones.
Contexto: Carpeta /api de Feria Andina; seguí las reglas de AGENTS.md. Modelo aprobado: [pegá el modelo aprobado]. Contrato aprobado: [pegá el contrato aprobado].
Restricciones: solo estructura y responsabilidades, sin código; una responsabilidad clara por capa; no agregues dependencias nuevas sin avisar, listalas aparte y no las instales; todo dentro de /api.
Formato: árbol de carpetas, una línea de responsabilidad por carpeta o archivo, flujo paso a paso de "crear pedido" por las capas y lista de dependencias propuestas.
```

- Qué revisé: Que cada capa tuviera una sola responsabilidad y que no sumara librerías sin avisar (regla de AGENTS.md).
- Qué corregí y por qué: No cambié la estructura propuesta. Acorté la restricción de capas a "una responsabilidad clara por capa" y dejé que la IA detalle cuál hace qué. Mantuve la regla de dependencias de AGENTS.md (listarlas aparte y no instalarlas), porque el repo prohíbe agregarlas sin avisar. También pasé el prompt al formato de la consigna.

### Paso 4 · Validaciones y errores
- Prompt:

```
Rol: Sos un desarrollador backend senior especializado en validación de datos y manejo de errores.
Objetivo: Definir qué se valida en cada endpoint y con qué código HTTP responde cuando algo falla.
Contexto: Feria Andina. Contrato aprobado: [pegá el contrato aprobado]. Estructura aprobada: [pegá la estructura aprobada]. En el módulo 1, calcularTotal lanzaba "Cantidad inválida" con cantidades negativas, pero aceptaba un descuento fuera de 0 a 1.
Restricciones: separá validaciones de formato y de negocio; cubrí cantidad inválida, descuento fuera de 0 a 1, pedido sin ítems, ids inexistentes y estado inválido; para cada una indicá cuándo falla, código HTTP y mensaje; mismo formato de error que el contrato; indicá en qué capa vive cada validación.
Formato: una tabla por endpoint (validación, cuándo falla, código HTTP, mensaje, capa) y, al final, lista de casos que no cubriste.
```

- Qué revisé: Que los códigos HTTP fueran coherentes entre endpoints y que cubriera cantidad inválida y descuento fuera de rango (el caso borde del módulo 1).
- Qué corregí y por qué: El prompt pedía cubrir "descuento fuera de 0 a 1", pero según el contrato del paso 2 el cliente no envía el descuento, así que ese caso no podía darse. Lo corregí agregando una validación: si el body trae `precio`, `descuento` o `total`, se rechaza con 400 "Campo no permitido". El CHECK de 0 a 1 de la base queda como respaldo. Así queda cubierto el caso borde del módulo 1 (descuento de 1.5).

## Una decisión que tomó el equipo (y no la IA)
Un pedido pertenece a una sola cooperativa. La IA lo dejó como supuesto: no estaba en el pedido. Elegimos esa opción porque cada cooperativa prepara y entrega por su cuenta, así que cada pedido tiene un solo responsable y un solo estado.

## Qué skill usaría más y por qué
Usaría más `nuevo-endpoint`. En la clase en vivo 2 hay que pasar `docs/api-pedidos.md` a código, y esta skill parte justo de ese contrato. `refactor-seguro` y `debug-error` las usaría cuando ya exista código.