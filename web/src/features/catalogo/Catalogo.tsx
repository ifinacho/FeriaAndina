import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { TarjetaProducto } from "../../components/TarjetaProducto/TarjetaProducto";
import { obtenerProductos } from "./catalogoSlice";
import styles from "./Catalogo.module.css";

interface CatalogoProps {
  cooperativaId: number;
  pagina?: number;
}

export function Catalogo({ cooperativaId, pagina = 1 }: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { productos, estadoCarga, error } = useAppSelector(
    (state) => state.catalogo,
  );

  useEffect(() => {
    void dispatch(obtenerProductos({ cooperativaId, pagina }));
  }, [cooperativaId, dispatch, pagina]);

  return (
    <section className={styles.catalogo} aria-labelledby="catalogo-titulo">
      <header className={styles.encabezado}>
        <p className={styles.eyebrow}>Feria Andina</p>
        <h1 id="catalogo-titulo">Catálogo de productos</h1>
      </header>

      {estadoCarga === "inactivo" || estadoCarga === "cargando" ? (
        <p className={styles.mensaje} role="status">
          Cargando catálogo...
        </p>
      ) : null}
      {estadoCarga === "error" && error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      {estadoCarga === "exitoso" && productos.length === 0 ? (
        <p className={styles.mensaje}>No hay productos para mostrar.</p>
      ) : null}
      {productos.length > 0 ? (
        <ul className={styles.productos}>
          {productos.map((producto) => (
            <li key={producto.id}>
              <TarjetaProducto producto={producto} />
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
