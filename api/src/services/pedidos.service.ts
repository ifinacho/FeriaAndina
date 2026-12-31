import type { PoolClient } from "pg";
import { pool } from "../db/pool";
import { HttpError } from "../errors/http-error";
import type {
  ItemNuevoPedido,
  NuevoPedido,
} from "../validations/pedidos.validation";
import { calcularTotal, itemsSinStock } from "./pedidos.reglas";

interface ProductoFila {
  id: number;
  cooperativa_id: number;
  precio: string | number;
  descuento: string | number;
  stock: number;
}

interface PedidoFila {
  id: number;
  creado_en: Date | string;
}

export interface PedidoCreado {
  id: number;
  cooperativaId: number;
  estado: "pendiente";
  comprador: { nombre: string; contacto: string };
  items: {
    productoId: number;
    cantidad: number;
    precioUnitario: number;
    descuento: number;
  }[];
  total: number;
  creadoEn: string;
}

async function buscarProductos(
  cliente: PoolClient,
  ids: number[],
): Promise<ProductoFila[]> {
  const marcadores = ids.map((_, indice) => `$${indice + 1}`).join(", ");
  const resultado = await cliente.query<ProductoFila>(
    `SELECT id, cooperativa_id, precio, descuento, stock
     FROM productos
     WHERE id IN (${marcadores})
     ORDER BY id ASC`,
    ids,
  );
  return resultado.rows;
}

async function descontarStock(
  cliente: PoolClient,
  items: ItemNuevoPedido[],
): Promise<void> {
  // El UPDATE vuelve a exigir stock suficiente: si otro pedido se llevó las unidades
  // entre la consulta y este punto, no se descuenta y se responde 409.
  for (const item of items) {
    const actualizacion = await cliente.query(
      `UPDATE productos
       SET stock = stock - $1::integer
       WHERE id = $2::integer AND stock >= $1::integer
       RETURNING id`,
      [item.cantidad, item.productoId],
    );
    if (actualizacion.rowCount === 0) {
      throw new HttpError(409, `Stock insuficiente para: ${item.productoId}`);
    }
  }
}

type ItemPedido = PedidoCreado["items"][number];

async function guardarPedido(
  cliente: PoolClient,
  datos: NuevoPedido,
  items: ItemPedido[],
  total: number,
): Promise<PedidoCreado> {
  const pedido = await cliente.query<PedidoFila>(
    `INSERT INTO pedidos (cooperativa_id, comprador_nombre, comprador_contacto, total)
     VALUES ($1, $2, $3, $4)
     RETURNING id, creado_en`,
    [datos.cooperativaId, datos.comprador.nombre, datos.comprador.contacto, total],
  );
  const { id, creado_en } = pedido.rows[0];

  for (const item of items) {
    await cliente.query(
      `INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, descuento)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, item.productoId, item.cantidad, item.precioUnitario, item.descuento],
    );
  }

  return {
    id,
    cooperativaId: datos.cooperativaId,
    estado: "pendiente",
    comprador: datos.comprador,
    items,
    total,
    creadoEn: new Date(creado_en).toISOString(),
  };
}

async function registrarPedido(
  cliente: PoolClient,
  datos: NuevoPedido,
): Promise<PedidoCreado> {
  const cooperativa = await cliente.query(
    "SELECT id FROM cooperativas WHERE id = $1",
    [datos.cooperativaId],
  );
  if (cooperativa.rowCount === 0) {
    throw new HttpError(404, "Cooperativa no encontrada");
  }

  const itemsOrdenados = [...datos.items].sort(
    (a, b) => a.productoId - b.productoId,
  );
  const productos = await buscarProductos(
    cliente,
    itemsOrdenados.map((item) => item.productoId),
  );
  if (productos.length !== itemsOrdenados.length) {
    throw new HttpError(404, "Producto no encontrado");
  }
  if (productos.some((producto) => producto.cooperativa_id !== datos.cooperativaId)) {
    throw new HttpError(400, "El producto no pertenece a la cooperativa");
  }

  const sinStock = itemsSinStock(itemsOrdenados, productos);
  if (sinStock.length > 0) {
    throw new HttpError(409, `Stock insuficiente para: ${sinStock.join(", ")}`);
  }

  await descontarStock(cliente, itemsOrdenados);

  const items = itemsOrdenados.map((item) => {
    const producto = productos.find((fila) => fila.id === item.productoId);
    if (producto === undefined) {
      throw new HttpError(404, "Producto no encontrado");
    }
    return {
      productoId: item.productoId,
      cantidad: item.cantidad,
      precioUnitario: Number(producto.precio),
      descuento: Number(producto.descuento),
    };
  });
  const total = calcularTotal(items);

  return guardarPedido(cliente, datos, items, total);
}

export async function crearPedido(datos: NuevoPedido): Promise<PedidoCreado> {
  const cliente = await pool.connect();
  try {
    await cliente.query("BEGIN");
    const pedido = await registrarPedido(cliente, datos);
    await cliente.query("COMMIT");
    return pedido;
  } catch (error) {
    await cliente.query("ROLLBACK");
    throw error;
  } finally {
    cliente.release();
  }
}
