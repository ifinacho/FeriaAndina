import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Pool } from "pg";
import { newDb } from "pg-mem";

// Por defecto los tests usan una base PostgreSQL en memoria (pg-mem), sin instalar nada.
// Si existe TEST_DATABASE_URL, usan esa base PostgreSQL real (se borra y se recrea el esquema).
const esquema = readFileSync(join(process.cwd(), "src/db/schema.sql"), "utf8");
const urlBaseReal = process.env.TEST_DATABASE_URL;

function crearPool(): Pool {
  if (urlBaseReal !== undefined) {
    return new Pool({ connectionString: urlBaseReal });
  }

  const base = newDb();
  base.public.none(esquema);
  const { Pool: PoolEnMemoria } = base.adapters.createPg();
  return new PoolEnMemoria() as Pool;
}

export const pool = crearPool();

export async function prepararEsquema(): Promise<void> {
  if (urlBaseReal === undefined) {
    return;
  }
  await pool.query("DROP SCHEMA public CASCADE");
  await pool.query("CREATE SCHEMA public");
  await pool.query(esquema);
}

export async function limpiar(): Promise<void> {
  await pool.query("DELETE FROM pedido_items");
  await pool.query("DELETE FROM pedidos");
  await pool.query("DELETE FROM productos");
  await pool.query("DELETE FROM cooperativas");
}

export interface DatosSembrados {
  cooperativaId: number;
  quinuaId: number;
  salId: number;
  productoAjenoId: number;
}

async function insertarProducto(
  cooperativaId: number,
  nombre: string,
  precio: number,
  descuento: number,
  stock: number,
): Promise<number> {
  const resultado = await pool.query<{ id: number }>(
    `INSERT INTO productos (cooperativa_id, nombre, precio, descuento, stock)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [cooperativaId, nombre, precio, descuento, stock],
  );
  return resultado.rows[0].id;
}

// Quinua: $19.99 con 15% de descuento y 5 unidades. Sal: $500 y una sola unidad.
export async function sembrar(): Promise<DatosSembrados> {
  const cooperativa = await pool.query<{ id: number }>(
    "INSERT INTO cooperativas (nombre) VALUES ($1) RETURNING id",
    ["Cooperativa Quinua"],
  );
  const otra = await pool.query<{ id: number }>(
    "INSERT INTO cooperativas (nombre) VALUES ($1) RETURNING id",
    ["Cooperativa Maíz"],
  );
  const cooperativaId = cooperativa.rows[0].id;

  return {
    cooperativaId,
    quinuaId: await insertarProducto(cooperativaId, "Quinua", 19.99, 0.15, 5),
    salId: await insertarProducto(cooperativaId, "Sal", 500, 0, 1),
    productoAjenoId: await insertarProducto(otra.rows[0].id, "Maíz", 300, 0, 10),
  };
}

export async function stockDe(productoId: number): Promise<number> {
  const resultado = await pool.query<{ stock: number }>(
    "SELECT stock FROM productos WHERE id = $1",
    [productoId],
  );
  return resultado.rows[0].stock;
}

export async function contar(tabla: "pedidos" | "pedido_items"): Promise<number> {
  const resultado = await pool.query<{ n: number }>(
    `SELECT COUNT(*)::int AS n FROM ${tabla}`,
  );
  return resultado.rows[0].n;
}
