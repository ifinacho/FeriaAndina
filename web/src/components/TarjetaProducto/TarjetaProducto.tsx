import type { Producto } from "../../features/catalogo/catalogoSlice";
import styles from "./TarjetaProducto.module.css";

interface TarjetaProductoProps {
  producto: Producto;
}

const formatoPrecio = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
});

export function TarjetaProducto({ producto }: TarjetaProductoProps) {
  return (
    <article className={styles.tarjeta}>
      <h2 className={styles.nombre}>{producto.nombre}</h2>
      <p className={styles.precio}>
        {formatoPrecio.format(producto.precio)}
      </p>
      <p className={producto.stock === 0 ? styles.sinStock : styles.stock}>
        {producto.stock === 0 ? "Sin stock" : `Stock: ${producto.stock}`}
      </p>
    </article>
  );
}
