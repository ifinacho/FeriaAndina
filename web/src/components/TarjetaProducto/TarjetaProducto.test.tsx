import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TarjetaProducto } from "./TarjetaProducto";

describe("TarjetaProducto", () => {
  it("muestra el nombre, precio en pesos y stock", () => {
    render(
      <TarjetaProducto
        producto={{
          id: 1,
          nombre: "Miel de monte",
          precio: 1234.5,
          stock: 8,
        }}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Miel de monte" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/1\.234,50/)).toBeInTheDocument();
    expect(screen.getByText("Stock: 8")).toBeInTheDocument();
  });

  it("muestra Sin stock cuando el stock es cero", () => {
    render(
      <TarjetaProducto
        producto={{ id: 2, nombre: "Harina", precio: 890, stock: 0 }}
      />,
    );

    expect(screen.getByText("Sin stock")).toBeInTheDocument();
    expect(screen.queryByText("Stock: 0")).not.toBeInTheDocument();
  });
});
