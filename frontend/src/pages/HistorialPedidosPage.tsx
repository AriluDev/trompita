import { useMemo, useState } from "react";
import { ClipboardList, RefreshCw, Search } from "lucide-react";

import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import { usePedidos } from "../hooks/usePedidos";
import type { Pedido } from "../types/pedido";

const formatearFecha = (fecha: string): string => {
  const fechaLocal = new Date(`${fecha.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(fechaLocal.getTime())) return fecha;

  return fechaLocal.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const nombreRecetas = (pedido: Pedido): string =>
  pedido.recetas.length > 0
    ? pedido.recetas.map(({ nombre }) => nombre).join(", ")
    : "Sin recetas disponibles";

export default function HistorialPedidosPage() {
  const { pedidos, advertenciaRecetas, cargando, error, recargar } = usePedidos();
  const [busqueda, setBusqueda] = useState("");

  const pedidosEntregados = useMemo(
    () => pedidos.filter((pedido) => pedido.estado === "Terminado"),
    [pedidos],
  );

  const pedidosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");
    if (!termino) return pedidosEntregados;

    return pedidosEntregados.filter((pedido) =>
      `#${pedido.id} ${nombreRecetas(pedido)}`
        .toLocaleLowerCase("es")
        .includes(termino),
    );
  }, [busqueda, pedidosEntregados]);

  return (
    <>
      <PageHeader
        titulo="Historial de pedidos"
        descripcion="Consulta los pedidos que ya fueron entregados."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="relative block w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cacao-300"
            aria-hidden
          />
          <span className="sr-only">Buscar pedido entregado</span>
          <input
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por número o receta"
            className="w-full rounded-lg border border-masa-200 bg-white py-2.5 pl-9 pr-3 text-sm text-cacao-900 outline-none placeholder:text-cacao-300 focus:border-frambuesa-400"
          />
        </label>
        <Button variante="secundario" onClick={recargar} disabled={cargando}>
          <RefreshCw className={`size-4 ${cargando ? "animate-spin" : ""}`} aria-hidden />
          Actualizar
        </Button>
      </div>

      {!cargando && !error && advertenciaRecetas && (
        <div role="status" className="mb-4 rounded-xl border border-miel-100 bg-miel-100 p-4 text-sm text-cacao-800">
          Algunos pedidos no muestran sus recetas: {advertenciaRecetas}
        </div>
      )}

      {cargando && <p className="text-cacao-500">Cargando historial...</p>}

      {!cargando && error && (
        <div role="alert" className="rounded-xl border border-frambuesa-100 bg-frambuesa-50 p-4 sm:p-5">
          <p className="font-medium text-frambuesa-700">{error}</p>
          <Button variante="secundario" className="mt-3" onClick={recargar}>
            <RefreshCw className="size-4" aria-hidden />
            Reintentar
          </Button>
        </div>
      )}

      {!cargando && !error && pedidosFiltrados.length === 0 && (
        <div className="rounded-xl border border-dashed border-masa-200 bg-white p-6 text-center sm:p-10">
          <ClipboardList className="mx-auto size-8 text-cacao-300" aria-hidden />
          <p className="mt-3 font-medium text-cacao-900">
            {pedidosEntregados.length === 0
              ? "Aún no hay pedidos entregados"
              : "No se encontraron resultados"}
          </p>
          <p className="mt-1 text-sm text-cacao-500">
            {pedidosEntregados.length === 0
              ? "Cuando marques un pedido como entregado, aparecerá aquí."
              : "Prueba con otro número o nombre de receta."}
          </p>
        </div>
      )}

      {!cargando && !error && pedidosFiltrados.length > 0 && (
        <section aria-label="Pedidos entregados" className="grid gap-4 xl:grid-cols-2">
          {pedidosFiltrados.map((pedido) => (
            <article key={pedido.id} className="rounded-xl border border-masa-200 bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl text-cacao-950">Pedido #{pedido.id}</h2>
                  <p className="mt-1 text-sm text-cacao-500">
                    Fecha de entrega: {formatearFecha(pedido.fechaEntrega)}
                  </p>
                </div>
                <span className="rounded-full bg-menta-100 px-2.5 py-1 text-xs font-semibold text-menta-700">
                  Entregado
                </span>
              </div>
              <h3 className="mb-2 mt-5 text-sm font-semibold text-cacao-800">Recetas</h3>
              {pedido.recetas.length === 0 ? (
                <p className="text-sm text-cacao-500">No hay recetas asociadas disponibles.</p>
              ) : (
                <ul className="divide-y divide-masa-100">
                  {pedido.recetas.map((receta) => (
                    <li
                      key={receta.idReceta}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <span className="text-sm text-cacao-800">{receta.nombre}</span>
                      <span className="rounded-md bg-masa-100 px-2.5 py-1 text-xs font-medium text-cacao-700">
                        {receta.cantidad} {receta.cantidad === 1 ? "tanda" : "tandas"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </section>
      )}
    </>
  );
}
