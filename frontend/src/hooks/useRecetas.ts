import { useEffect, useState } from "react";

import { obtenerRecetas } from "../services/receta.service";
import type { Receta } from "../types/receta";
import { obtenerMensajeError } from "../utils/errors";

export function useRecetas() {
  const [recetas, setRecetas] = useState<Receta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let activo = true;

    obtenerRecetas()
      .then((datos) => {
        if (!activo) return;
        setRecetas(datos);
        setError(null);
      })
      .catch((e: unknown) => {
        if (activo) setError(obtenerMensajeError(e, "No se pudieron cargar las recetas"));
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

  return { recetas, cargando, error, recargar };
}
