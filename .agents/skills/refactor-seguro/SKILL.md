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
4. Mensaje de commit (Conventional Commits).

## Ejemplo (calcularTotal, módulo 1)

Entrada:

```ts
type ItemCarrito = { precio: number; cantidad: number; descuento?: number }

export function calcularTotal(items: ItemCarrito[]): number {
  let total = 0
  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error('Cantidad inválida')
    }
    total += item.precio * item.cantidad * (1 - (item.descuento ?? 0))
  }
  return Math.round((total + Number.EPSILON) * 100) / 100
}
```

Salida:

```ts
type ItemCarrito = { precio: number; cantidad: number; descuento?: number }

function subtotalDelItem(item: ItemCarrito): number {
  return item.precio * item.cantidad * (1 - (item.descuento ?? 0))
}

function redondearADosDecimales(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100
}

export function calcularTotal(items: ItemCarrito[]): number {
  let total = 0
  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error('Cantidad inválida')
    }
    total += subtotalDelItem(item)
  }
  return redondearADosDecimales(total)
}
```

Cambios: se extrajeron `subtotalDelItem` y `redondearADosDecimales`. Firma, mensaje de error y cuentas quedan iguales.
Verificación: `npm test` en /web, los 3 tests existentes pasan sin tocarlos.
