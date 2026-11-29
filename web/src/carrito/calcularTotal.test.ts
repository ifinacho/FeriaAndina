import { describe, expect, it } from 'vitest';
import { calcularTotal } from './calcularTotal';

describe('calcularTotal', () => {
  it('devuelve 0 para un carrito vacío', () => {
    expect(calcularTotal([])).toBe(0);
  });

  it('calcula el total de un producto con descuento redondeado a 2 decimales', () => {
    const total = calcularTotal([
      { precio: 19.99, cantidad: 3, descuento: 0.15 },
    ]);

    expect(total).toBe(50.97);
  });

  it('lanza un Error con "Cantidad inválida" si alguna cantidad es negativa', () => {
    expect(() =>
      calcularTotal([
        { precio: 100, cantidad: 1 },
        { precio: 50, cantidad: -2 },
      ]),
    ).toThrow('Cantidad inválida');
  });
});
