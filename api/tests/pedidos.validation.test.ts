import { describe, expect, it } from "vitest";
import { HttpError } from "../src/errors/http-error";
import { validarNuevoPedido } from "../src/validations/pedidos.validation";

const pedidoValido = {
  cooperativaId: 1,
  comprador: { nombre: "Ana Pérez", contacto: "ana@mail.com" },
  items: [{ productoId: 10, cantidad: 2 }],
};

function capturarError(cuerpo: unknown): HttpError {
  try {
    validarNuevoPedido(cuerpo);
  } catch (error) {
    if (error instanceof HttpError) {
      return error;
    }
    throw error;
  }
  throw new Error("Se esperaba un HttpError y no se lanzó ninguno");
}

function con(cambios: Record<string, unknown>): Record<string, unknown> {
  return { ...pedidoValido, ...cambios };
}

describe("validarNuevoPedido", () => {
  it("acepta un pedido válido y recorta los espacios del comprador", () => {
    const resultado = validarNuevoPedido(
      con({ comprador: { nombre: "  Ana Pérez ", contacto: " ana@mail.com " } }),
    );
    expect(resultado.comprador).toEqual({ nombre: "Ana Pérez", contacto: "ana@mail.com" });
  });

  it.each([null, [], "texto", 5])("rechaza un cuerpo que no es un objeto (%j)", (cuerpo) => {
    expect(capturarError(cuerpo)).toMatchObject({
      status: 400,
      message: "El cuerpo debe ser un objeto JSON",
    });
  });

  it.each(["precio", "descuento", "total"])(
    "rechaza el campo %s si lo manda el cliente",
    (campo) => {
      expect(capturarError(con({ [campo]: 1 }))).toMatchObject({
        status: 400,
        message: `Campo no permitido: ${campo}`,
      });
    },
  );

  it.each([0, -1, 1.5, "1", null, 2 ** 53])(
    "rechaza una cantidad inválida (%j)",
    (cantidad) => {
      const error = capturarError(con({ items: [{ productoId: 10, cantidad }] }));
      expect(error).toMatchObject({ status: 400, message: "Cantidad inválida" });
    },
  );

  it.each([0, -3, 2.5, "7"])("rechaza un productoId inválido (%j)", (productoId) => {
    const error = capturarError(con({ items: [{ productoId, cantidad: 1 }] }));
    expect(error).toMatchObject({ status: 400, message: "Producto inválido" });
  });

  it.each([[], "x", undefined])("rechaza un pedido sin productos (%j)", (items) => {
    expect(capturarError(con({ items }))).toMatchObject({
      status: 400,
      message: "El pedido no tiene productos",
    });
  });

  it("acepta 50 productos y rechaza 51 (límite)", () => {
    const hacerItems = (cantidad: number) =>
      Array.from({ length: cantidad }, (_, indice) => ({ productoId: indice + 1, cantidad: 1 }));

    expect(validarNuevoPedido(con({ items: hacerItems(50) })).items).toHaveLength(50);
    expect(capturarError(con({ items: hacerItems(51) }))).toMatchObject({
      status: 400,
      message: "El pedido supera el máximo de 50 productos",
    });
  });

  it("rechaza el mismo producto repetido", () => {
    const items = [
      { productoId: 10, cantidad: 1 },
      { productoId: 10, cantidad: 2 },
    ];
    expect(capturarError(con({ items }))).toMatchObject({
      status: 400,
      message: "Producto repetido",
    });
  });

  it.each([0, -1, 1.5, "1"])("rechaza una cooperativaId inválida (%j)", (cooperativaId) => {
    expect(capturarError(con({ cooperativaId }))).toMatchObject({
      status: 400,
      message: "Cooperativa inválida",
    });
  });

  it.each([
    { nombre: "", contacto: "ana@mail.com" },
    { nombre: "Ana", contacto: "   " },
    { nombre: "x".repeat(101), contacto: "ana@mail.com" },
    "Ana",
  ])("rechaza datos del comprador inválidos (%j)", (comprador) => {
    expect(capturarError(con({ comprador }))).toMatchObject({
      status: 400,
      message: "Datos del comprador inválidos",
    });
  });
});
