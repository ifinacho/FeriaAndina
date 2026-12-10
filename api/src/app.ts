import express from "express";
import { errorMiddleware } from "./errors/error.middleware";
import { productosRouter } from "./routes/productos.routes";

const app = express();

app.use("/api/productos", productosRouter);
app.use(errorMiddleware);

export default app;
