import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import type { QueryResult } from "pg";

interface ProductoFila {
  id: number;
  nombre: string;
  precio: string;
  stock: number;
}

const queryMock = vi.hoisted(() =>
  vi.fn<(...args: unknown[]) => Promise<QueryResult<ProductoFila>>>(),
);

vi.mock("../src/db/pool", () => ({
  pool: {
    query: queryMock,
  },
}));

import app from "../src/app";

describe("GET /api/productos", () => {
  beforeEach(() => {
    queryMock.mockReset();
  });

  it("devuelve el catálogo de la cooperativa con precio numérico y página predeterminada", async () => {
    queryMock.mockResolvedValueOnce({
      command: "SELECT",
      rowCount: 1,
      oid: 0,
      fields: [],
      rows: [{ id: 8, nombre: "Quinua", precio: "12.50", stock: 6 }],
    } satisfies QueryResult<ProductoFila>);

    const respuesta = await request(app)
      .get("/api/productos")
      .query({ cooperativaId: "4" });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([
      { id: 8, nombre: "Quinua", precio: 12.5, stock: 6 },
    ]);
    expect(queryMock).toHaveBeenCalledWith(
      expect.stringContaining("WHERE cooperativa_id = $1"),
      [4, 20, "0"],
    );
    expect(queryMock).toHaveBeenCalledWith(
      expect.stringContaining("SELECT id, nombre, precio, stock"),
      expect.any(Array),
    );
    expect(queryMock).toHaveBeenCalledWith(
      expect.stringContaining("ORDER BY id ASC"),
      expect.any(Array),
    );
  });

  it("responde 400 cuando falta cooperativaId", async () => {
    const respuesta = await request(app).get("/api/productos");

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({
      error: "cooperativaId debe ser un entero positivo",
    });
    expect(queryMock).not.toHaveBeenCalled();
  });

  it("responde 400 cuando cooperativaId no es un entero positivo", async () => {
    const respuesta = await request(app)
      .get("/api/productos")
      .query({ cooperativaId: "4.5" });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({
      error: "cooperativaId debe ser un entero positivo",
    });
    expect(queryMock).not.toHaveBeenCalled();
  });

  it("responde 400 cuando pagina no es un entero desde 1", async () => {
    const respuesta = await request(app)
      .get("/api/productos")
      .query({ cooperativaId: "4", pagina: "0" });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({
      error: "pagina debe ser un entero positivo",
    });
    expect(queryMock).not.toHaveBeenCalled();
  });

  it("calcula el offset de la página solicitada", async () => {
    queryMock.mockResolvedValueOnce({
      command: "SELECT",
      rowCount: 0,
      oid: 0,
      fields: [],
      rows: [],
    } satisfies QueryResult<ProductoFila>);

    const respuesta = await request(app)
      .get("/api/productos")
      .query({ cooperativaId: "4", pagina: "3" });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([]);
    expect(queryMock).toHaveBeenCalledWith(expect.any(String), [4, 20, "40"]);
  });
});
