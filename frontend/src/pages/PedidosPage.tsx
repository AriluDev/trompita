import { useMemo, useState } from "react";
import { CalendarDays, ClipboardList, RefreshCw, Search } from "lucide-react";

import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import { usePedidos } from "../hooks/usePedidos";

const ESTADOS: Record<string, string> = {
  Pendiente: "bg-miel-100 text-miel-700",
  Empezado: "bg-menta-100 text-menta-700",
  Interrumpido: "bg-frambuesa-50 text-frambuesa-700",
  Terminado: "bg-masa-100 text-cacao-700",
};

const formatearFecha = (fecha: string): string => {
  const fechaLocal = new Date(`${fecha.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(fechaLocal.getTime())) return fecha;

  return fechaLocal.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function PedidosPage() {
  const { pedidos, advertenciaRecetas, cargando, error, recargar } = usePedidos();
  const [busqueda, setBusqueda] = useState("");

  const pendientes = useMemo(
    () => pedidos.filter((pedido) => pedido.estado === "Pendiente").length,
    [pedidos],
  );

  const pedidosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");
    if (!termino) return pedidos;

    return pedidos.filter((pedido) =>
      `#${pedido.id} ${pedido.estado} ${pedido.recetas.map((receta) => receta.nombre).join(" ")}`
        .toLocaleLowerCase("es")
        .includes(termino),
    );
  }, [busqueda, pedidos]);

  return (
    <>
      <PageHeader
        titulo="Pedidos"
        descripcion="Consulta las fechas de entrega, estados y recetas asociadas."
      />

      <section aria-label="Resumen de pedidos" className="mb-6 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-xl border border-masa-200 bg-white p-4">
          <span className="grid size-10 place-items-center rounded-lg bg-masa-100 text-cacao-700">
            <ClipboardList className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-2xl font-semibold text-cacao-950">{pedidos.length}</p>
            <p className="text-sm text-cacao-500">Pedidos registrados</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-masa-200 bg-white p-4">
          <span className="grid size-10 place-items-center rounded-lg bg-miel-100 text-miel-700">
            <CalendarDays className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-2xl font-semibold text-cacao-950">{pendientes}</p>
            <p className="text-sm text-cacao-500">Pendientes</p>
          </div>
        </div>
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="relative block w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cacao-300"
            aria-hidden
          />
          <span className="sr-only">Buscar pedido, estado o receta</span>
          <input
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar pedido, estado o receta"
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
          No se pudieron mostrar las recetas asociadas: {advertenciaRecetas}
        </div>
      )}

      {cargando && <p className="text-cacao-500">Cargando pedidos...</p>}

      {!cargando && error && (
        <div role="alert" className="rounded-xl border border-frambuesa-100 bg-frambuesa-50 p-5">
          <p className="font-medium text-frambuesa-700">{error}</p>
          <Button variante="secundario" className="mt-3" onClick={recargar}>
            <RefreshCw className="size-4" aria-hidden />
            Reintentar
          </Button>
        </div>
      )}

      {!cargando && !error && pedidosFiltrados.length === 0 && (
        <div className="rounded-xl border border-dashed border-masa-200 bg-white p-10 text-center">
          <ClipboardList className="mx-auto size-8 text-cacao-300" aria-hidden />
          <p className="mt-3 font-medium text-cacao-900">
            {pedidos.length === 0 ? "Aún no hay pedidos registrados" : "No se encontraron resultados"}
          </p>
          <p className="mt-1 text-sm text-cacao-500">
            {pedidos.length === 0
              ? "Cuando el backend tenga pedidos, aparecerán aquí."
              : "Prueba con otro número, estado o nombre de receta."}
          </p>
        </div>
      )}

      {!cargando && !error && pedidosFiltrados.length > 0 && (
        <section aria-label="Lista de pedidos" className="grid gap-4 xl:grid-cols-2">
          {pedidosFiltrados.map((pedido) => (
            <article key={pedido.id} className="rounded-xl border border-masa-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl text-cacao-950">Pedido #{pedido.id}</h2>
                  <p className="mt-1 text-sm text-cacao-500">
                    Entrega: {formatearFecha(pedido.fechaEntrega)}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    ESTADOS[pedido.estado] ?? "bg-masa-100 text-cacao-700"
                  }`}
                >
                  {pedido.estado}
                </span>
              </div>

              <h3 className="mb-2 mt-5 text-sm font-semibold text-cacao-800">Recetas</h3>
              {pedido.recetas.length === 0 ? (
                <p className="text-sm text-cacao-500">No hay recetas asociadas a este pedido.</p>
              ) : (
                <ul className="divide-y divide-masa-100">
                  {pedido.recetas.map((receta) => (
                    <li key={receta.id} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="text-sm text-cacao-800">{receta.nombre}</span>
                      <span className="rounded-md bg-masa-100 px-2.5 py-1 text-xs font-medium text-cacao-700">
                        Rendimiento: {receta.rendimiento}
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
