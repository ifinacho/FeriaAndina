import { HttpError } from "../errors/http-error";

export interface ConsultaProductos {
  cooperativaId: number;
  pagina: number;
}

interface ParametrosProductos {
  cooperativaId?: unknown;
  pagina?: unknown;
}

function enteroPositivo(valor: unknown, parametro: string): number {
  if (typeof valor !== "string" || !/^\d+$/.test(valor)) {
    throw new HttpError(400, `${parametro} debe ser un entero positivo`);
  }

  const numero = Number(valor);
  if (!Number.isSafeInteger(numero) || numero < 1) {
    throw new HttpError(400, `${parametro} debe ser un entero positivo`);
  }

  return numero;
}

export function validarConsultaProductos(
  parametros: ParametrosProductos,
): ConsultaProductos {
  return {
    cooperativaId: enteroPositivo(parametros.cooperativaId, "cooperativaId"),
    pagina:
      parametros.pagina === undefined
        ? 1
        : enteroPositivo(parametros.pagina, "pagina"),
  };
}
