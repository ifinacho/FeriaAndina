import express from "express";
import { errorMiddleware } from "./errors/error.middleware";
import { pedidosRouter } from "./routes/pedidos.routes";
import { productosRouter } from "./routes/productos.routes";

const app = express();

app.use(express.json({ limit: "10kb" }));
app.use("/api/productos", productosRouter);
app.use("/api/pedidos", pedidosRouter);
app.use(errorMiddleware);

export default app;
