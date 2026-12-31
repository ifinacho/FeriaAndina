import { Router } from "express";
import { crearPedidoController } from "../controllers/pedidos.controller";

export const pedidosRouter = Router();

pedidosRouter.post("/", crearPedidoController);
