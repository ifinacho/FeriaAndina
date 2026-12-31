import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

vi.mock("../src/db/pool", async () => {
  const { pool } = await import("./helpers/base-de-prueba.js");
  return { pool };
});

import app from "../src/app";
import {
  contar,
  limpiar,
  prepararEsquema,
  sembrar,
  stockDe,
  type DatosSembrados,
} from "./helpers/base-de-prueba";

const comprador = { nombre: "Ana Pérez", contacto: "ana@mail.com" };

describe("POST /api/pedidos (integración con base de prueba)", () => {
  let datos: DatosSembrados;

  beforeAll(async () => {
    await prepararEsquema();
  });

  beforeEach(async () => {
    await limpiar();
    datos = await sembrar();
  });

  it("crea el pedido, calcula el total y descuenta el stock (201)", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: datos.cooperativaId,
        comprador,
        items: [{ productoId: datos.quinuaId, cantidad: 2 }],
      });

    expect(respuesta.status).toBe(201);
    expect(respuesta.headers.location).toBe(`/api/pedidos/${respuesta.body.id}`);
    expect(respuesta.body).toMatchObject({
      cooperativaId: datos.cooperativaId,
      estado: "pendiente",
      comprador,
      items: [
        { productoId: datos.quinuaId, cantidad: 2, precioUnitario: 19.99, descuento: 0.15 },
      ],
      total: 33.98,
    });
    expect(await stockDe(datos.quinuaId)).toBe(3);
    expect(await contar("pedidos")).toBe(1);
    expect(await contar("pedido_items")).toBe(1);
  });

  it("responde 400 con una cantidad negativa y no toca la base", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: datos.cooperativaId,
        comprador,
        items: [{ productoId: datos.quinuaId, cantidad: -1 }],
      });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: "Cantidad inválida" });
    expect(await stockDe(datos.quinuaId)).toBe(5);
    expect(await contar("pedidos")).toBe(0);
  });

  it("responde 409 cuando no alcanza el stock y no cambia nada", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: datos.cooperativaId,
        comprador,
        items: [{ productoId: datos.salId, cantidad: 2 }],
      });

    expect(respuesta.status).toBe(409);
    expect(respuesta.body).toEqual({
      error: `Stock insuficiente para: ${datos.salId}`,
    });
    expect(await stockDe(datos.salId)).toBe(1);
    expect(await contar("pedidos")).toBe(0);
  });

  it("es todo o nada: si un ítem no tiene stock, los demás no se descuentan", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: datos.cooperativaId,
        comprador,
        items: [
          { productoId: datos.quinuaId, cantidad: 1 },
          { productoId: datos.salId, cantidad: 2 },
        ],
      });

    expect(respuesta.status).toBe(409);
    expect(await stockDe(datos.quinuaId)).toBe(5);
    expect(await stockDe(datos.salId)).toBe(1);
    expect(await contar("pedidos")).toBe(0);
  });

  it("acepta pedir justo el stock disponible y después responde 409", async () => {
    const pedido = {
      cooperativaId: datos.cooperativaId,
      comprador,
      items: [{ productoId: datos.salId, cantidad: 1 }],
    };

    const primero = await request(app).post("/api/pedidos").send(pedido);
    const segundo = await request(app).post("/api/pedidos").send(pedido);

    expect(primero.status).toBe(201);
    expect(await stockDe(datos.salId)).toBe(0);
    expect(segundo.status).toBe(409);
    expect(await contar("pedidos")).toBe(1);
  });

  it("con dos pedidos a la vez por la última unidad, uno se crea y el otro recibe 409", async () => {
    const pedido = {
      cooperativaId: datos.cooperativaId,
      comprador,
      items: [{ productoId: datos.salId, cantidad: 1 }],
    };

    const respuestas = await Promise.all([
      request(app).post("/api/pedidos").send(pedido),
      request(app).post("/api/pedidos").send(pedido),
    ]);

    expect(respuestas.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await stockDe(datos.salId)).toBe(0);
    expect(await contar("pedidos")).toBe(1);
  });

  it("responde 404 si el producto no existe", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: datos.cooperativaId,
        comprador,
        items: [{ productoId: 999999, cantidad: 1 }],
      });

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ error: "Producto no encontrado" });
  });

  it("responde 404 si la cooperativa no existe", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: 999999,
        comprador,
        items: [{ productoId: datos.quinuaId, cantidad: 1 }],
      });

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ error: "Cooperativa no encontrada" });
  });

  it("responde 400 si el producto es de otra cooperativa", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: datos.cooperativaId,
        comprador,
        items: [{ productoId: datos.productoAjenoId, cantidad: 1 }],
      });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({
      error: "El producto no pertenece a la cooperativa",
    });
  });

  it("rechaza con 400 un precio enviado por el cliente", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: datos.cooperativaId,
        comprador,
        items: [{ productoId: datos.quinuaId, cantidad: 1, precio: 0.01 }],
      });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: "Campo no permitido: precio" });
    expect(await contar("pedidos")).toBe(0);
  });

  it("responde 400 y no 500 cuando el JSON está mal formado", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .set("Content-Type", "application/json")
      .send('{"cooperativaId": 1,');

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: "JSON inválido" });
  });
});
