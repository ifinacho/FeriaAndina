import type { RequestHandler } from "express";
import { listarProductos } from "../services/productos.service";
import { validarConsultaProductos } from "../validations/productos.validation";

export const obtenerProductos: RequestHandler = async (req, res, next) => {
  try {
    const consulta = validarConsultaProductos(req.query);
    const productos = await listarProductos(
      consulta.cooperativaId,
      consulta.pagina,
    );
    res.status(200).json(productos);
  } catch (error) {
    next(error);
  }
};
