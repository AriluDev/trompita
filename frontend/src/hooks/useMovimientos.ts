import { useEffect, useState } from "react";

import { obtenerMovimientos } from "../services/movimiento.service";
import type { Movimiento } from "../types/movimiento";
import { obtenerMensajeError } from "../utils/errors";

export function useMovimientos() {
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let activo = true;
    obtenerMovimientos()
      .then((datos) => {
        if (!activo) return;
        setMovimientos(datos);
        setError(null);
      })
      .catch((e: unknown) => {
        if (activo) setError(obtenerMensajeError(e, "No se pudieron cargar los movimientos."));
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

  return { movimientos, cargando, error, recargar };
}
