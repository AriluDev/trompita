import { useEffect, useState } from "react";

import { obtenerPedidos } from "../services/pedido.service";
import type { Pedido } from "../types/pedido";
import { obtenerMensajeError } from "../utils/errors";

export function usePedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [advertenciaRecetas, setAdvertenciaRecetas] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let activo = true;

    obtenerPedidos()
      .then((resultado) => {
        if (!activo) return;
        setPedidos(resultado.pedidos);
        setAdvertenciaRecetas(resultado.advertenciaRecetas);
        setError(null);
      })
      .catch((e: unknown) => {
        if (activo) setError(obtenerMensajeError(e, "No se pudieron cargar los pedidos"));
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

  return { pedidos, advertenciaRecetas, cargando, error, recargar };
}
