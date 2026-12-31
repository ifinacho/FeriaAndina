import { HttpError } from "../errors/http-error";

export interface ItemNuevoPedido {
  productoId: number;
  cantidad: number;
}

export interface NuevoPedido {
  cooperativaId: number;
  comprador: { nombre: string; contacto: string };
  items: ItemNuevoPedido[];
}

const MAXIMO_ITEMS = 50;
const MAXIMO_TEXTO = 100;

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function rechazarCamposNoPermitidos(
  objeto: Record<string, unknown>,
  permitidos: string[],
): void {
  const extra = Object.keys(objeto).find((clave) => !permitidos.includes(clave));
  if (extra !== undefined) {
    throw new HttpError(400, `Campo no permitido: ${extra}`);
  }
}

function enteroPositivo(valor: unknown, mensaje: string): number {
  if (typeof valor !== "number" || !Number.isSafeInteger(valor) || valor < 1) {
    throw new HttpError(400, mensaje);
  }
  return valor;
}

function textoNoVacio(valor: unknown, mensaje: string): string {
  if (typeof valor !== "string") {
    throw new HttpError(400, mensaje);
  }
  const texto = valor.trim();
  if (texto === "" || texto.length > MAXIMO_TEXTO) {
    throw new HttpError(400, mensaje);
  }
  return texto;
}

function validarComprador(valor: unknown): NuevoPedido["comprador"] {
  if (!esObjeto(valor)) {
    throw new HttpError(400, "Datos del comprador inválidos");
  }
  rechazarCamposNoPermitidos(valor, ["nombre", "contacto"]);

  return {
    nombre: textoNoVacio(valor.nombre, "Datos del comprador inválidos"),
    contacto: textoNoVacio(valor.contacto, "Datos del comprador inválidos"),
  };
}

function validarItem(valor: unknown): ItemNuevoPedido {
  if (!esObjeto(valor)) {
    throw new HttpError(400, "Cada ítem debe ser un objeto");
  }
  rechazarCamposNoPermitidos(valor, ["productoId", "cantidad"]);

  return {
    productoId: enteroPositivo(valor.productoId, "Producto inválido"),
    cantidad: enteroPositivo(valor.cantidad, "Cantidad inválida"),
  };
}

function validarItems(valor: unknown): ItemNuevoPedido[] {
  if (!Array.isArray(valor) || valor.length === 0) {
    throw new HttpError(400, "El pedido no tiene productos");
  }
  if (valor.length > MAXIMO_ITEMS) {
    throw new HttpError(400, `El pedido supera el máximo de ${MAXIMO_ITEMS} productos`);
  }

  const items = valor.map(validarItem);
  const ids = new Set(items.map((item) => item.productoId));
  if (ids.size !== items.length) {
    throw new HttpError(400, "Producto repetido");
  }
  return items;
}

export function validarNuevoPedido(cuerpo: unknown): NuevoPedido {
  if (!esObjeto(cuerpo)) {
    throw new HttpError(400, "El cuerpo debe ser un objeto JSON");
  }
  // El precio, el descuento y el total los pone el servidor: si llegan del cliente se rechazan.
  rechazarCamposNoPermitidos(cuerpo, ["cooperativaId", "comprador", "items"]);

  return {
    cooperativaId: enteroPositivo(cuerpo.cooperativaId, "Cooperativa inválida"),
    comprador: validarComprador(cuerpo.comprador),
    items: validarItems(cuerpo.items),
  };
}
