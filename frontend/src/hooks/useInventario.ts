import { useEffect, useState } from "react";

import { obtenerInventario } from "../services/inventario.service";
import type { ProductoInventario } from "../types/inventario";
import type { UnidadMedida } from "../types/unidadMedida";
import { obtenerMensajeError } from "../utils/errors";

export function useInventario() {
  const [productos, setProductos] = useState<ProductoInventario[]>([]);
  const [unidades, setUnidades] = useState<UnidadMedida[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let activo = true;

    obtenerInventario()
      .then((datos) => {
        if (!activo) return;
        setProductos(datos.productos);
        setUnidades(datos.unidades);
        setError(null);
      })
      .catch((e: unknown) => {
        if (activo) {
          setError(obtenerMensajeError(e, "No se pudo cargar el inventario"));
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [version]);

  const recargar = () => {
    setCargando(true);
    setVersion((actual) => actual + 1);
  };

  return { productos, unidades, cargando, error, recargar };
}
