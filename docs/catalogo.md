# Catálogo de productos

## GET `/api/productos`

Devuelve los productos de una cooperativa. Cada solicitud debe identificar la
cooperativa y solo expone los campos usados por el catálogo.

### Parámetros de consulta

| Parámetro | Requerido | Descripción |
| --- | --- | --- |
| `cooperativaId` | Sí | Identificador entero positivo de la cooperativa. |
| `pagina` | No | Página entera desde 1. Por defecto es `1`; cada página contiene hasta 20 productos. |

Los productos se ordenan de forma estable por `id` ascendente.

### Respuesta exitosa

`200 OK` con un arreglo JSON. `precio` se devuelve como número.

```json
[
  {
    "id": 8,
    "nombre": "Quinua",
    "precio": 12.5,
    "stock": 6
  }
]
```

Una página sin productos devuelve `200 OK` con `[]`.

### Errores

Los parámetros ausentes o inválidos responden `400 Bad Request`. Los errores
usan el formato común `{ "error": "..." }`.

```json
{
  "error": "pagina debe ser un entero positivo"
}
```

Los errores inesperados del servidor responden `500 Internal Server Error` con
el mismo formato.

### Ejemplo

```http
GET /api/productos?cooperativaId=4&pagina=2
```

## Componente frontend `Catalogo`

`Catalogo` recibe el `cooperativaId` y opcionalmente la `pagina` (por defecto,
`1`). Al montarse despacha `obtenerProductos`, consulta el endpoint y presenta
los estados de carga, error y catálogo vacío. Cada producto se representa con
`TarjetaProducto`, que formatea el precio en pesos argentinos y muestra
«Sin stock» si no hay unidades disponibles.
