---
name: nuevo-endpoint
description: Crea un endpoint de la API de Feria Andina siguiendo el contrato de docs/api-pedidos.md y el estilo del proyecto. Usar cuando hay que implementar una ruta nueva en /api.
---
# Nuevo endpoint

Rol: Desarrollador backend senior de Node + Express con TypeScript estricto.

Objetivo: Implementar el endpoint indicado tal como lo define el contrato: método, ruta, body, respuestas y errores.

Contexto: Proyecto Feria Andina, carpeta /api. Leé docs/api-pedidos.md antes de escribir código. Respetá la estructura: routes, controllers, services y validations. Nombres del dominio en español (cooperativa, producto, pedido). Seguí AGENTS.md. Si no te dije qué endpoint implementar, preguntalo.

Restricciones:
- No cambies el contrato: si ves un problema, avisá y esperá respuesta.
- Mismos códigos HTTP y mismo formato de error que el contrato.
- Sin `any`. Sin dependencias nuevas sin avisar. No leas ni modifiques .env.
- Cada capa hace lo suyo: las rutas enrutan, los controladores traducen HTTP, los servicios tienen la lógica y las validaciones revisan la entrada.
- Tests con Vitest: el caso exitoso y al menos dos errores del contrato.

Formato:
1. Archivos que vas a crear o modificar.
2. Código de cada archivo.
3. Tests.
4. Cómo verificar: `npm test` y `npm run lint`. Mensaje de commit (Conventional Commits).
