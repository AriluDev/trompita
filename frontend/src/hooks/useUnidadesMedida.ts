import { useCallback, useEffect, useState } from "react";

import {
  crearUnidadMedida,
  eliminarUnidadMedida,
  obtenerUnidadesMedida,
} from "../services/unidadMedida.service";
import type { NuevaUnidadMedida, UnidadMedida } from "../types/unidadMedida";
import { obtenerMensajeError } from "../utils/errors";

export function useUnidadesMedida() {
  const [unidades, setUnidades] = useState<UnidadMedida[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let activo = true;

    obtenerUnidadesMedida()
      .then((datos) => {
        if (!activo) return;
        setUnidades(datos);
        setError(null);
      })
      .catch((e: unknown) => {
        if (activo) setError(obtenerMensajeError(e, "No se pudieron cargar las unidades de medida"));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [version]);

  const recargar = useCallback(() => {
    setCargando(true);
    setVersion((v) => v + 1);
  }, []);

  const agregar = async (nueva: NuevaUnidadMedida) => {
    const creada = await crearUnidadMedida(nueva);
    setUnidades((actuales) => [...actuales, creada]);
  };

  const quitar = async (unidad: UnidadMedida) => {
    await eliminarUnidadMedida(unidad.nombre);
    setUnidades((actuales) => actuales.filter((u) => u.id !== unidad.id));
  };

  return { unidades, cargando, error, recargar, agregar, quitar };
}
