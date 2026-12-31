export interface ItemSolicitado {
  productoId: number;
  cantidad: number;
}

export interface ProductoConStock {
  id: number;
  stock: number;
}

export interface ItemConPrecio {
  precioUnitario: number;
  cantidad: number;
  descuento: number;
}

export function hayStockSuficiente(stock: number, cantidad: number): boolean {
  return Number.isInteger(cantidad) && cantidad >= 1 && stock >= cantidad;
}

export function itemsSinStock(
  items: ItemSolicitado[],
  productos: ProductoConStock[],
): number[] {
  const stockPorProducto = new Map(
    productos.map((producto) => [producto.id, producto.stock]),
  );

  return items
    .filter(
      (item) =>
        !hayStockSuficiente(stockPorProducto.get(item.productoId) ?? 0, item.cantidad),
    )
    .map((item) => item.productoId);
}

export function calcularTotal(items: ItemConPrecio[]): number {
  // Se trabaja en centavos y en porcentajes enteros para no arrastrar errores de punto flotante.
  const numerador = items.reduce((acumulado, item) => {
    const precioEnCentavos = Math.round(item.precioUnitario * 100);
    const porcentajePagado = 100 - Math.round(item.descuento * 100);
    return acumulado + precioEnCentavos * item.cantidad * porcentajePagado;
  }, 0);

  return Math.round(numerador / 100) / 100;
}
