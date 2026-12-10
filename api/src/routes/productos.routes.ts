import { Router } from "express";
import { obtenerProductos } from "../controllers/productos.controller";

export const productosRouter = Router();

productosRouter.get("/", obtenerProductos);
