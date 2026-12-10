import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

export interface ParametrosCatalogo {
  cooperativaId: number;
  pagina: number;
}

type EstadoCarga = "inactivo" | "cargando" | "exitoso" | "error";

interface EstadoCatalogo {
  productos: Producto[];
  estadoCarga: EstadoCarga;
  error: string | null;
}

const estadoInicial: EstadoCatalogo = {
  productos: [],
  estadoCarga: "inactivo",
  error: null,
};

function esProducto(valor: unknown): valor is Producto {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    return false;
  }

  return (
    "id" in valor &&
    typeof valor.id === "number" &&
    Number.isInteger(valor.id) &&
    "nombre" in valor &&
    typeof valor.nombre === "string" &&
    "precio" in valor &&
    typeof valor.precio === "number" &&
    Number.isFinite(valor.precio) &&
    "stock" in valor &&
    typeof valor.stock === "number" &&
    Number.isInteger(valor.stock) &&
    valor.stock >= 0
  );
}

function esErrorApi(valor: unknown): valor is { error: string } {
  return (
    typeof valor === "object" &&
    valor !== null &&
    "error" in valor &&
    typeof valor.error === "string"
  );
}

export const obtenerProductos = createAsyncThunk<
  Producto[],
  ParametrosCatalogo,
  { rejectValue: string }
>("catalogo/obtenerProductos", async ({ cooperativaId, pagina }, thunkApi) => {
  const parametros = new URLSearchParams({
    cooperativaId: String(cooperativaId),
    pagina: String(pagina),
  });
  const respuesta = await fetch(`/api/productos?${parametros.toString()}`);
  const cuerpo = await respuesta.text();
  let datos: unknown;

  try {
    datos = JSON.parse(cuerpo);
  } catch {
    return thunkApi.rejectWithValue(
      respuesta.ok
        ? "La respuesta del catálogo no contiene JSON válido"
        : `No se pudieron cargar los productos (${respuesta.status})`,
    );
  }

  if (!respuesta.ok) {
    return thunkApi.rejectWithValue(
      esErrorApi(datos)
        ? datos.error
        : `No se pudieron cargar los productos (${respuesta.status})`,
    );
  }

  if (!Array.isArray(datos) || !datos.every(esProducto)) {
    return thunkApi.rejectWithValue(
      "La respuesta del catálogo tiene un formato inválido",
    );
  }

  return datos;
});

const catalogoSlice = createSlice({
  name: "catalogo",
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(obtenerProductos.pending, (state) => {
        state.estadoCarga = "cargando";
        state.error = null;
        state.productos = [];
      })
      .addCase(obtenerProductos.fulfilled, (state, action) => {
        state.estadoCarga = "exitoso";
        state.productos = action.payload;
      })
      .addCase(obtenerProductos.rejected, (state, action) => {
        state.estadoCarga = "error";
        state.error =
          action.payload ??
          action.error.message ??
          "No se pudieron cargar los productos";
      });
  },
});

export const catalogoReducer = catalogoSlice.reducer;
