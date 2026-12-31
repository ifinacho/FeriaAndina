import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import type { QueryResult } from "pg";

const queryMock = vi.hoisted(() =>
  vi.fn<(...args: unknown[]) => Promise<QueryResult>>(),
);

vi.mock("../src/db/pool", () => ({
  pool: {
    query: queryMock,
  },
}));

import app from "../src/app";

const respuestaVacia = {
  command: "SELECT",
  rowCount: 0,
  oid: 0,
  fields: [],
  rows: [],
} satisfies QueryResult;

describe("Seguridad de la API (OWASP Top 10:2025)", () => {
  beforeEach(() => {
    queryMock.mockReset();
    queryMock.mockResolvedValue(respuestaVacia);
  });

  describe("A02 Security Misconfiguration", () => {
    it("no revela que el servidor usa Express (cabecera X-Powered-By)", async () => {
      const respuesta = await request(app)
        .get("/api/productos")
        .query({ cooperativaId: "1" });

      expect(respuesta.status).toBe(200);
      expect(respuesta.headers["x-powered-by"]).toBeUndefined();
    });

    it("pide a los navegadores que no adivinen el tipo de contenido (nosniff)", async () => {
      const respuesta = await request(app)
        .get("/api/productos")
        .query({ cooperativaId: "1" });

      expect(respuesta.headers["x-content-type-options"]).toBe("nosniff");
    });
  });

  describe("A10 Mishandling of Exceptional Conditions", () => {
    it("ante un error inesperado responde 500 genérico y no filtra detalles internos", async () => {
      const consola = vi.spyOn(console, "error").mockImplementation(() => undefined);
      queryMock.mockRejectedValueOnce(
        new Error("password authentication failed for user admin en 10.0.0.5:5432"),
      );

      const respuesta = await request(app)
        .get("/api/productos")
        .query({ cooperativaId: "1" });

      expect(respuesta.status).toBe(500);
      expect(respuesta.body).toEqual({ error: "Error interno del servidor" });
      expect(JSON.stringify(respuesta.body)).not.toContain("10.0.0.5");
      consola.mockRestore();
    });
  });

  describe("A05 Injection", () => {
    it("rechaza un cuerpo con __proto__ (contaminación de prototipos)", async () => {
      const respuesta = await request(app)
        .post("/api/pedidos")
        .set("Content-Type", "application/json")
        .send('{"__proto__": {"admin": true}, "cooperativaId": 1}');

      expect(respuesta.status).toBe(400);
      expect(respuesta.body).toEqual({ error: "Campo no permitido: __proto__" });
    });

    it("no deja pasar una inyección SQL en cooperativaId (400 y sin consultar la base)", async () => {
      const respuesta = await request(app)
        .get("/api/productos")
        .query({ cooperativaId: "1 OR 1=1" });

      expect(respuesta.status).toBe(400);
      expect(queryMock).not.toHaveBeenCalled();
    });
  });
});
