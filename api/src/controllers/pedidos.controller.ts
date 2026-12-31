import type { RequestHandler } from "express";
import { crearPedido } from "../services/pedidos.service";
import { validarNuevoPedido } from "../validations/pedidos.validation";

export const crearPedidoController: RequestHandler = async (req, res, next) => {
  try {
    const datos = validarNuevoPedido(req.body);
    const pedido = await crearPedido(datos);
    res.status(201).location(`/api/pedidos/${pedido.id}`).json(pedido);
  } catch (error) {
    next(error);
  }
};
