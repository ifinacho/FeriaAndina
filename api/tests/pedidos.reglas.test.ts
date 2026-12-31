import { describe, expect, it } from "vitest";
import {
  calcularTotal,
  hayStockSuficiente,
  itemsSinStock,
} from "../src/services/pedidos.reglas";

describe("hayStockSuficiente", () => {
  it("acepta pedir justo el stock disponible (límite)", () => {
    expect(hayStockSuficiente(5, 5)).toBe(true);
  });

  it("rechaza pedir una unidad más que el stock (límite)", () => {
    expect(hayStockSuficiente(5, 6)).toBe(false);
  });

  it("rechaza cualquier cantidad cuando el stock es 0", () => {
    expect(hayStockSuficiente(0, 1)).toBe(false);
  });

  it("rechaza una cantidad 0 o negativa", () => {
    expect(hayStockSuficiente(5, 0)).toBe(false);
    expect(hayStockSuficiente(5, -1)).toBe(false);
  });

  it("rechaza una cantidad con decimales", () => {
    expect(hayStockSuficiente(5, 1.5)).toBe(false);
  });
});

describe("itemsSinStock", () => {
  const productos = [
    { id: 1, stock: 5 },
    { id: 2, stock: 1 },
  ];

  it("devuelve una lista vacía cuando alcanza para todos los ítems", () => {
    const items = [
      { productoId: 1, cantidad: 5 },
      { productoId: 2, cantidad: 1 },
    ];
    expect(itemsSinStock(items, productos)).toEqual([]);
  });

  it("lista solo los productos que no alcanzan", () => {
    const items = [
      { productoId: 1, cantidad: 1 },
      { productoId: 2, cantidad: 2 },
    ];
    expect(itemsSinStock(items, productos)).toEqual([2]);
  });

  it("trata un producto que no figura en la lista como sin stock", () => {
    expect(itemsSinStock([{ productoId: 99, cantidad: 1 }], productos)).toEqual([99]);
  });
});

describe("calcularTotal", () => {
  it("devuelve 0 para un pedido sin ítems", () => {
    expect(calcularTotal([])).toBe(0);
  });

  it("aplica el descuento y redondea a 2 decimales (19.99 x 2 al 15%)", () => {
    expect(calcularTotal([{ precioUnitario: 19.99, cantidad: 2, descuento: 0.15 }])).toBe(33.98);
  });

  it("coincide con el caso del módulo 1 (19.99 x 3 al 15%)", () => {
    expect(calcularTotal([{ precioUnitario: 19.99, cantidad: 3, descuento: 0.15 }])).toBe(50.97);
  });

  it("devuelve 0 cuando el descuento es del 100%", () => {
    expect(calcularTotal([{ precioUnitario: 500, cantidad: 2, descuento: 1 }])).toBe(0);
  });

  it("evita los errores de punto flotante (0.10 x 3 es 0.30)", () => {
    expect(calcularTotal([{ precioUnitario: 0.1, cantidad: 3, descuento: 0 }])).toBe(0.3);
  });

  it("redondea medio centavo hacia arriba", () => {
    expect(calcularTotal([{ precioUnitario: 0.05, cantidad: 1, descuento: 0.5 }])).toBe(0.03);
  });

  it("suma varios ítems", () => {
    const items = [
      { precioUnitario: 19.99, cantidad: 2, descuento: 0.15 },
      { precioUnitario: 500, cantidad: 1, descuento: 0 },
    ];
    expect(calcularTotal(items)).toBe(533.98);
  });
});
