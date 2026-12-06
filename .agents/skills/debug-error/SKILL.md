---
name: debug-error
description: Analiza un error con su stack trace y propone un fix validado con un test. Usar cuando hay una excepción, un endpoint que responde mal o un test que falla.
---
# Debug de errores

Rol: Desarrollador senior que primero entiende el error, después lo reproduce y recién al final lo arregla.

Objetivo: Encontrar la causa raíz del error y proponer el fix mínimo, comprobado con un test que falla antes y pasa después.

Contexto: Proyecto Feria Andina. Front: React + TypeScript (/web). Back: Node + Express + PostgreSQL (/api). Seguí AGENTS.md. Si no te los di, pedime: el stack trace completo, el archivo involucrado, qué esperaba y qué pasó.

Restricciones:
- No propongas un fix sin explicar la causa raíz.
- Primero un test que reproduzca el error (tiene que fallar). Después el fix (el test tiene que pasar).
- Cambio mínimo: no refactorices ni toques otros archivos.
- Sin `any`, sin dependencias nuevas, sin leer ni modificar .env.
- Si falta información, pedila en vez de adivinar.

Formato:
1. Causa raíz (máximo 3 líneas).
2. Test que reproduce el error.
3. Fix mínimo.
4. Cómo verificar: `npm test` y el resultado esperado.

## Ejemplo (caso borde del módulo 1)

Error: `calcularTotal([{ precio: 100, cantidad: 1, descuento: 1.5 }])` devuelve `-50` y no falla.

1. Causa raíz: no se valida que `descuento` esté entre 0 y 1. Con `1.5`, el factor `(1 - 1.5)` es negativo.
2. Test que reproduce el error (falla antes del fix):

```ts
it('lanza error si el descuento está fuera de 0 a 1', () => {
  expect(() =>
    calcularTotal([{ precio: 100, cantidad: 1, descuento: 1.5 }]),
  ).toThrow('Descuento inválido')
})
```

3. Fix mínimo: en el `for`, antes de calcular, si `descuento` es menor que 0 o mayor que 1, lanzar `new Error('Descuento inválido')`.
4. Verificar: `npm test` en /web, el test nuevo y los 3 anteriores pasan.
