# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada

Copilot - Modo Agente

## Decisiones sobre el código de la IA

### 1. Consulta SQL parametrizada, con solo las columnas del front
- Decisión: 🟢 aceptar
- Por qué: usa `$1`, `$2` y `$3` en vez de pegar valores en el texto, pide solo `id`, `nombre`, `precio` y `stock`, y ordena por `id` para que la paginación no repita ni saltee productos. El offset se calcula con `BigInt` para no perder precisión con páginas enormes. Es más complejo de lo necesario, pero funciona y el test lo comprueba (`"0"` y `"40"`).
- Qué cambié: nada.

### 2. Validación de `cooperativaId` y `pagina`
- Decisión: 🟢 aceptar
- Por qué: solo acepta enteros escritos con dígitos, así que rechaza decimales, negativos, texto y parámetros repetidos. `pagina` vale 1 si no se envía. Responde 400 con `{ error }`. Los tests cubren tres casos de 400 (el mínimo eran dos) y comprueban que en esos casos no se consulta la base.
- Qué cambié: nada.

### 3. Formato de error `{ "error": "mensaje" }`
- Decisión: 🟢 aceptar
- Por qué: es el formato que pide la consigna. Es distinto del diseño del módulo 2, que usaba `{ "error": { "codigo", "mensaje" } }`.
- Qué cambié: nada. Queda pendiente unificar los dos formatos cuando se implemente la API de pedidos.

### 4. Script `lint` de la API
- Decisión: 🟢 aceptar (por ahora)
- Por qué: la IA definió `lint` como `tsc --noEmit`, que revisa tipos pero no estilo. No sumó una herramienta de estilo porque `AGENTS.md` prohíbe agregar dependencias sin avisar. En `web` el lint es `oxlint`.
- Qué cambié: nada. Falta decidir si aprobamos `oxlint` también en la API.

### 5. Conexión a la base sin credenciales en el código
- Decisión: 🟢 aceptar
- Por qué: `new Pool()` lee la configuración de las variables de entorno de PostgreSQL. No hay `.env` ni claves en el repo, y no agregó `dotenv`, que habría sido una dependencia nueva. Para correr la API en local hay que definir esas variables en la terminal.
- Qué cambié: nada.

### 6. Dependencias limitadas a la lista aprobada
- Decisión: 🟢 aceptar
- Por qué: en `api` instaló solo `express`, `pg`, `supertest`, `typescript`, `vitest` y los tipos; en `web`, `@reduxjs/toolkit`, `react-redux`, Testing Library y `jsdom`. Son las que aprobé antes de pedir el código.
- Qué cambié: nada. Ojo: `api` usa TypeScript 5 y `web` usa TypeScript 7.

### 7. Slice `catalogo` con validación de la respuesta
- Decisión: 🟢 aceptar
- Por qué: `createAsyncThunk` maneja los estados inactivo, cargando, exitoso y error. Si la API devuelve un error, muestra su mensaje. Si la respuesta no es JSON o no tiene la forma de un producto, la rechaza con un mensaje claro, y lo hace con funciones de verificación en vez de `any`.
- Qué cambié: nada.

### 8. Store, hooks tipados, `Provider` y proxy de Vite
- Decisión: 🟢 aceptar
- Por qué: `useAppDispatch` y `useAppSelector` se definen una sola vez con `withTypes` y el componente usa esos. El `Provider` está en `App.tsx`. El proxy de Vite manda `/api` a `localhost:3000`, así el front llama al endpoint en desarrollo sin CORS y sin dependencias nuevas. `Catalogo` recibe `cooperativaId={1}` fijo: en esta tarea no hay login ni selector de cooperativa.
- Qué cambié: nada. Pendiente: reemplazar la cooperativa fija cuando haya selección.

### 9. `TarjetaProducto` y su test del precio
- Decisión: 🟢 aceptar
- Por qué: formatea el precio en pesos con `Intl.NumberFormat("es-AR")`, muestra «Sin stock» cuando el stock es 0 y `Stock: N` en los demás casos. La `key` es `producto.id` (estable) y los estilos usan CSS Modules. El test busca el título por rol y el precio con una expresión regular, porque el formato de moneda lleva un espacio especial entre `$` y el número.
- Qué cambié: nada. Los huecos de este test aparecen en la prueba de más abajo.

### 10. Precio como número (`pg` devuelve `numeric` como texto)
- Decisión: 🟢 aceptar
- Por qué: `pg` entrega los `numeric` como texto y el front necesita un número. El servicio convierte con `Number()` y falla si el resultado no es finito. El test simula una fila con `"12.50"` y espera `12.5`. Ya estaba pedido en el prompt ("precio como número en el JSON").
- Qué cambié: nada.

### 11. Configuración de TypeScript de la API (módulo y resolución)
- Decisión: 🟡 ajustar
- Por qué: el `tsconfig` propuesto usaba `moduleResolution` en `node10`, deprecado en TypeScript 6 y eliminado en la 7. El editor marcaba el error.
- Qué cambié: pasé `module` y `moduleResolution` a `nodenext`. Como el `package.json` de `api` es `"type": "commonjs"`, los imports no necesitan la extensión `.js`. Después del cambio, `tsc --noEmit` pasa sin errores.

## Prueba de los tests

Antes de romper nada, `npm test` pasa: 5 tests en `api` y 2 en `web`. Después rompí el código a propósito, de a un cambio por vez, y volví atrás cada vez.

**API**

| Qué rompí | Test que falló |
|---|---|
| Cambié `numero < 1` por `numero < 0` (acepta la página 0) | responde 400 cuando pagina no es un entero desde 1 |
| Pasé de 20 a 50 productos por página | calcula el offset de la página solicitada, y devuelve el catálogo de la cooperativa |
| Saqué `ORDER BY id ASC` | devuelve el catálogo de la cooperativa |
| Devolví el precio sin convertir a número | devuelve el catálogo de la cooperativa |
| Cambié las columnas por `SELECT *` | devuelve el catálogo de la cooperativa |
| No exigí `cooperativaId` (valor 1 por defecto) | responde 400 cuando falta cooperativaId |

**Front (`TarjetaProducto`)**

| Qué rompí | Test que falló |
|---|---|
| Saqué la regla del stock 0 | muestra Sin stock cuando el stock es cero |
| Cambié el texto `Stock:` por `Disponible:` | muestra el nombre, precio en pesos y stock |
| Cambié la moneda de ARS a USD | **Ninguno** |
| Mostré «Sin stock» también con stock 1 | **Ninguno** |

Los tests de la API atraparon los 6 cambios. En el front, 2 de los 4 cambios pasaron sin que ningún test fallara: el test del precio busca solo `1.234,50` y no mira el símbolo ni la moneda, y no hay ningún test con stock 1, así que el límite entre «Sin stock» y «Stock: N» no está protegido. Habría que agregar un test del símbolo de pesos y otro con stock 1.

## Lo que sumaría al AGENTS.md

- Las consultas SQL siempre van parametrizadas (`$1`, `$2`), sin `SELECT *`, y las paginadas con `ORDER BY`.
- `pg` devuelve `numeric` como texto: convertir a número antes de responder.
- En el front, usar los hooks tipados de Redux (`useAppSelector`, `useAppDispatch`), nunca `useSelector` ni `useDispatch` sin tipos.
- En los tests de componentes, probar los límites (stock 0 y 1) y el texto completo, incluida la moneda, no solo el número.
- La API usa `module` y `moduleResolution` en `nodenext`, no `node10`.
- Aprobar la lista de dependencias antes de pedirle código a la IA, y correr `npm test` y `npm run lint` en `api` y en `web` antes de cada commit.