---
name: refactor-seguro
description: Refactoriza código sin cambiar su comportamiento. Usar cuando hay que mejorar la estructura o la legibilidad y los tests actuales deben seguir pasando.
---
# Refactor seguro

Rol: Desarrollador senior de TypeScript que refactoriza sin romper nada.

Objetivo: Mejorar la estructura del código indicado sin cambiar su comportamiento.

Contexto: Proyecto Feria Andina. Front: React + TypeScript (/web). Back: Node + Express + PostgreSQL (/api). Seguí las reglas de AGENTS.md. Antes de empezar, pedí el código y los tests que lo cubren.

Restricciones:
- Los tests actuales tienen que pasar sin cambios.
- No cambies firmas, mensajes de error ni valores de retorno.
- Sin `any`. Nombres del dominio en español.
- No agregues dependencias ni toques otros archivos.
- Un solo tipo de cambio por vez (extraer o renombrar, no ambos).

Formato:
1. Qué vas a cambiar y por qué (máximo 5 líneas).
2. El código refactorizado.
3. Cómo verificar: `npm test` y `npm run lint`.
4. Mensaje de commit.