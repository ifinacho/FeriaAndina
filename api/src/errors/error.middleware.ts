import type { ErrorRequestHandler } from "express";
import { HttpError } from "./http-error";

interface ErrorDeCuerpo {
  type: string;
  status: number;
}

function esErrorDeCuerpo(error: unknown): error is ErrorDeCuerpo {
  return (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    typeof error.type === "string" &&
    error.type.startsWith("entity.") &&
    "status" in error &&
    typeof error.status === "number"
  );
}

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  if (esErrorDeCuerpo(error)) {
    const mensaje =
      error.type === "entity.too.large"
        ? "El cuerpo de la solicitud es demasiado grande"
        : "JSON inválido";
    res.status(error.status).json({ error: mensaje });
    return;
  }

  console.error(error);
  res.status(500).json({ error: "Error interno del servidor" });
};
