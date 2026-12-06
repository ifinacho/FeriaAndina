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