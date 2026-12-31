-- Esquema de la base de Feria Andina (PostgreSQL).
-- Se aplica a mano en producción y lo usan los tests de integración.

CREATE TABLE cooperativas (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE,
  localidad TEXT
);

CREATE TABLE productos (
  id SERIAL PRIMARY KEY,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas(id),
  nombre TEXT NOT NULL,
  precio NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
  descuento NUMERIC(3,2) NOT NULL DEFAULT 0 CHECK (descuento BETWEEN 0 AND 1),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
);

-- El catálogo filtra por cooperativa y ordena por id: este índice evita recorrer toda la tabla.
CREATE INDEX productos_cooperativa_id_id_idx ON productos (cooperativa_id, id);

CREATE TABLE pedidos (
  id SERIAL PRIMARY KEY,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas(id),
  comprador_nombre TEXT NOT NULL,
  comprador_contacto TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'confirmado', 'entregado', 'cancelado')),
  total NUMERIC(10,2) NOT NULL CHECK (total >= 0),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE pedido_items (
  id SERIAL PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(10,2) NOT NULL CHECK (precio_unitario >= 0),
  descuento NUMERIC(3,2) NOT NULL DEFAULT 0 CHECK (descuento BETWEEN 0 AND 1),
  UNIQUE (pedido_id, producto_id)
);
