import express from "express";
import { errorMiddleware } from "./errors/error.middleware";
import { pedidosRouter } from "./routes/pedidos.routes";
import { productosRouter } from "./routes/productos.routes";

const app = express();

// A02 (Security Misconfiguration): no revelar la tecnología del servidor ni dejar
// que el navegador adivine el tipo de contenido.
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
});

app.use(express.json({ limit: "10kb" }));
app.use("/api/productos", productosRouter);
app.use("/api/pedidos", pedidosRouter);
app.use(errorMiddleware);

export default app;
