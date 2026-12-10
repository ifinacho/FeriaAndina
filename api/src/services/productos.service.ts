import { pool } from "../db/pool";

const PRODUCTOS_POR_PAGINA = 20;

interface ProductoRow {
  id: number;
  nombre: string;
  precio: string | number;
  stock: number;
}

export interface ProductoCatalogo {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

export async function listarProductos(
  cooperativaId: number,
  pagina: number,
): Promise<ProductoCatalogo[]> {
  const offset =
    (BigInt(pagina) - 1n) * BigInt(PRODUCTOS_POR_PAGINA);
  const resultado = await pool.query<ProductoRow>(
    `SELECT id, nombre, precio, stock
     FROM productos
     WHERE cooperativa_id = $1
     ORDER BY id ASC
     LIMIT $2 OFFSET $3`,
    [cooperativaId, PRODUCTOS_POR_PAGINA, offset.toString()],
  );

  return resultado.rows.map((producto) => {
    const precio = Number(producto.precio);
    if (!Number.isFinite(precio)) {
      throw new Error("El precio del producto no es numérico");
    }

    return {
      id: producto.id,
      nombre: producto.nombre,
      precio,
      stock: producto.stock,
    };
  });
}
