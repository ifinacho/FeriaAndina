# Bitácora M4 · Calidad antes del deploy

## Tests
- Regla elegida: stock al crear un pedido (`POST /api/pedidos`). Si no alcanza el stock, responde 409 y no cambia nada.
- Casos borde de la IA (✅ validados / ❌ descartados):
  - ✅ cantidad igual al stock (límite): se acepta y el stock queda en 0.
  - ✅ cantidad una unidad mayor que el stock (límite): 409.
  - ✅ stock 0: 409.
  - ✅ cantidad 0, negativa o decimal: 400 `Cantidad inválida`.
  - ✅ varios ítems y uno sin stock: todo o nada, no se descuenta ninguno.
  - ✅ dos pedidos a la vez por la última unidad: uno da 201 y el otro 409.
  - ❌ stock negativo en la base: no hace falta probarlo en la API, lo impide el `CHECK (stock >= 0)`.
  - ❌ producto inactivo: el modelo no tiene ese concepto.
  - ❌ devolver el stock al cancelar un pedido: todavía no existe el endpoint de cancelar.
  - Casos que sumé: ✅ cantidad mayor que un entero seguro (2^53) y ✅ el mismo producto repetido en el pedido (400).
- Tests escritos: 46 unitarios (stock, total y validaciones) y 11 de integración con Supertest y una base de prueba (uno válido 201, uno inválido 400 y uno sin stock 409, más los casos de arriba). Corren con una base PostgreSQL en memoria (`pg-mem`) y también contra un PostgreSQL real con `TEST_DATABASE_URL`: pasan 67 de 67 en las dos.
- Qué mostró la cobertura: antes del módulo, 82 % de líneas (5 tests). Ahora 94,6 % (67 tests). No estaba probado el error 500 genérico (lo cubrí en el paso de seguridad). Sigue sin probarse `server.ts` y `pool.ts` (arranque y conexión, que los tests reemplazan), el precio no numérico de `productos.service.ts` (línea 37), dos ramas de `pedidos.validation.ts` (nombre del comprador que no es texto, ítem que no es objeto) y una rama inalcanzable de `pedidos.service.ts`.

## Refactors
| Smell | Archivo | Commit |
|---|---|---|
| Método largo (`registrarPedido`, 86 líneas) con una variable `descuento` que en realidad guardaba el resultado del UPDATE de stock | `api/src/services/pedidos.service.ts` | `refactor(api): extrae descontarStock del servicio de pedidos` (a1b2c3d) |
| Mezcla de niveles de abstracción: reglas de negocio junto con los INSERT del pedido y sus ítems | `api/src/services/pedidos.service.ts` | `refactor(api): extrae guardarPedido del servicio de pedidos` (a1b2c3d) |

Los 62 tests pasaron en verde después de cada refactor. Detecté otros dos smells y no los apliqué: búsqueda lineal repetida (`find` dentro de `map`, con 50 ítems como máximo no importa) y una rama inalcanzable que solo existe para el tipado (arreglarla obliga a cambiar tipos y el riesgo supera el beneficio).

## Code review (PR: https://github.com/ifinacho/FeriaAndina/pull/1)
| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
| Condición de carrera: si cambian `cooperativaId` o `pagina`, una respuesta vieja puede pisar a la nueva (no hay `AbortController` ni se compara el `requestId`). | 🟢 correcto | Lo comprobé con un test descartable: con dos consultas en vuelo, si la vieja llega al final, la pantalla muestra los productos de la cooperativa 1 aunque se pidió la 2. Hoy no se nota porque `cooperativaId` es fijo y no hay botones de página. |
| El PR no incluye el esquema SQL ni un índice en `productos(cooperativa_id)`: el filtro recorrerá toda la tabla a medida que crezca. | 🟢 correcto | El PR no trae ningún `.sql` y PostgreSQL no crea índices en las claves foráneas. Lo corregí: `schema.sql` crea el índice `(cooperativa_id, id)`. |
| Falta paginación en la interfaz: `Catalogo` acepta `pagina` pero nadie la cambia. | 🟡 discutible | Es cierto, pero el Paso 2 del módulo 3 no pide controles de página. Es una mejora futura, no un defecto del PR. |
| El front llama a `/api/productos` con ruta relativa y el proxy de Vite solo existe en desarrollo: en producción falta una variable de entorno o un proxy inverso. | 🟡 discutible | El proxy está en `server` de `vite.config.ts` (solo desarrollo) y no hay `VITE_API_URL`. Si front y API se sirven bajo el mismo dominio, la ruta relativa funciona. Hay que definir el despliegue antes del deploy. |
| La paginación con `OFFSET` es lenta en páginas profundas: conviene paginar por cursor. | 🟡 discutible | Es cierto en general, pero la consigna pide `?pagina=`, el máximo es 20 por página y el filtro por cooperativa mantiene el resultado chico. |
| `npm run lint` de la API es `tsc --noEmit` y no revisa estilo como pide `AGENTS.md`. | 🟡 discutible | Es verdad, pero un linter de estilo es una dependencia nueva y `AGENTS.md` obliga a aprobarla antes. Queda pendiente decidir si se suma `oxlint`, como en `web`. |
| Al empezar una carga se vacía la lista (`pending` pone `productos = []`), lo que parpadea al cambiar de página. | 🟡 discutible | Es una decisión de experiencia de usuario. Vaciar evita mostrar productos de otra cooperativa mientras llega la respuesta nueva, que es justo lo que muestra el primer comentario. |

- Mi observación: los tests de `TarjetaProducto` no detectan un cambio de moneda (ARS a USD) ni el límite de stock 1. Lo comprobé en el módulo 3 rompiendo el código a propósito y ningún test falló. La IA no lo marcó.

## Seguridad
- npm audit: `api` y `web` dan 0 vulnerabilidades. En el repo y en todo el historial de todas las ramas no hay `.env`, claves, cadenas de conexión ni archivos de credenciales.
- Vulnerabilidad corregida: se exponía la tecnología del servidor (`X-Powered-By: Express`) y faltaba `X-Content-Type-Options: nosniff` (categoría OWASP: A02:2025 Security Misconfiguration, severidad baja). La revisión de los endpoints no encontró hallazgos en A01 (no hay endpoints que lean o cambien pedidos y el catálogo es público por diseño), A05 (consultas parametrizadas) ni A10 (el 500 es genérico). Queda pendiente un límite de pedidos por IP: hoy un bot podría agotar el stock (A06) y arreglarlo exige una dependencia nueva y definir el proxy.
- Test que lo demuestra: `api/tests/seguridad.test.ts`. Antes del fix fallaba con `expected 'Express' to be undefined` y `expected undefined to be 'nosniff'`; después del fix pasa.
